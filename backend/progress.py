"""
SignVoice - Progress module (backend)

Works with the existing Learn screen (lesson / sign documents in db.lessons,
per-user progress in db.progress) and adds the data the Dashboard and the
Progress page need: day streak, per-lesson progress, last 7 days, recent signs.

Endpoints (all need  Authorization: Bearer <token>):
    GET /api/progress[?tz=<minutes east of UTC>]          summary for Dashboard / Progress page
    PUT /api/progress/lessons/<lesson_id>/items/<item_id> {"learned": true|false}
    PUT /api/progress/lessons/<lesson_id>                 {"learned": true|false}  (lessons without signs)

Every time a sign is newly marked as learned, one row is written to
db.progress_events. The streak, 7-day chart and "recently learned" list are
built from those rows.
"""
from datetime import datetime, timedelta, timezone

from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from db import db

progress_bp = Blueprint("progress", __name__)
progress_col = db["progress"]
events_col = db["progress_events"]

try:
    events_col.create_index([("user_id", 1), ("learned_at", -1)])
except Exception as exc:  # DB not reachable at import time; app still starts
    print("progress_events index not created:", exc)


# ------------------------------------------------------------------- helpers
def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _tz_offset():
    """Browser sends ?tz=330 for India so 'today' follows the user's own clock."""
    try:
        minutes = int(request.args.get("tz", 0))
    except ValueError:
        minutes = 0
    return timedelta(minutes=max(-840, min(840, minutes)))


def _label(doc, default):
    for key in ("label", "name", "title", "word", "text"):
        if doc.get(key):
            return str(doc[key])
    return default


def _streak(days, today):
    """Consecutive active days, ending today (or yesterday if nothing yet today)."""
    cursor = today if today in days else today - timedelta(days=1)
    count = 0
    while cursor in days:
        count += 1
        cursor -= timedelta(days=1)
    return count


def build_summary(user_id, offset=timedelta(0)):
    try:
        user_oid = ObjectId(user_id)
    except (InvalidId, TypeError):
        return {
            "progress": {}, "signs_learned": 0, "total_signs": 0, "lessons_completed": 0,
            "percent": 0, "streak": 0, "lessons": [], "last_7_days": [], "recent": [],
            "next_lesson": None, "quiz_average": None,
        }

    lessons = list(
        db.lessons.find({}, {"title": 1, "name": 1, "items": 1}).sort([("order", 1), ("_id", 1)])
    )
    titles = {str(l["_id"]): _label(l, "Lesson") for l in lessons}
    lesson_items = {
        str(l["_id"]): {
            str(i["_id"]): _label(i, "Sign") for i in l.get("items", []) if i.get("_id") is not None
        }
        for l in lessons
    }
    prog_docs = {
        str(d["lesson_id"]): d
        for d in progress_col.find({"user_id": user_oid, "lesson_id": {"$exists": True}})
    }

    progress, lessons_out = {}, []
    signs_learned = total_signs = lessons_completed = 0
    next_lesson = None

    for lesson in lessons:
        lid = str(lesson["_id"])
        items = lesson_items[lid]
        doc = prog_docs.get(lid, {})
        if items:
            done = sorted(str(i) for i in doc.get("completed_items", []) if str(i) in items)
            total, learned = len(items), len(done)
            completed = learned == total
        else:
            done = []
            completed = bool(doc.get("completed"))
            total, learned = 1, int(completed)

        progress[lid] = {"completed_items": done, "completed": completed}
        signs_learned += learned
        total_signs += total
        lessons_completed += int(completed)
        lessons_out.append(
            {"id": lid, "title": titles[lid], "learned": learned, "total": total, "complete": completed}
        )
        if next_lesson is None and not completed:
            next_lesson = titles[lid]

    # ---- activity (streak, last 7 days, recent)
    events = list(events_col.find({"user_id": user_oid}).sort("learned_at", -1))
    local_day = lambda dt: (dt + offset).date()
    today = local_day(_now())

    active_days = {local_day(e["learned_at"]) for e in events}
    # signs learned before activity tracking existed still count for their last-updated day
    active_days |= {
        local_day(d["updated_at"]) for d in prog_docs.values() if isinstance(d.get("updated_at"), datetime)
    }

    last_7 = []
    for back in range(6, -1, -1):
        day = today - timedelta(days=back)
        last_7.append(
            {"date": day.isoformat(), "count": sum(1 for e in events if local_day(e["learned_at"]) == day)}
        )

    recent = []
    for e in events:
        lid = str(e["lesson_id"])
        if lid not in lesson_items:
            continue
        recent.append(
            {
                "label": lesson_items[lid].get(str(e.get("item_id"))) or titles[lid],
                "lesson": titles[lid],
                "learned_at": e["learned_at"].replace(tzinfo=timezone.utc).isoformat(),
            }
        )
        if len(recent) == 5:
            break

    return {
        # used by the Learn screen and Dashboard
        "progress": progress,
        "signs_learned": signs_learned,
        "total_signs": total_signs,
        "lessons_completed": lessons_completed,
        # new
        "percent": round(signs_learned / total_signs * 100) if total_signs else 0,
        "streak": _streak(active_days, today),
        "lessons": lessons_out,
        "last_7_days": last_7,
        "recent": recent,
        "next_lesson": next_lesson,
        "quiz_average": None,  # filled in when the Quiz module exists
    }


# -------------------------------------------------------------------- routes
@progress_bp.get("/api/progress")
@jwt_required()
def get_progress():
    return jsonify(build_summary(get_jwt_identity(), _tz_offset()))


@progress_bp.put("/api/progress/lessons/<lesson_id>/items/<item_id>")
@jwt_required()
def set_item_learned(lesson_id, item_id):
    user_id = get_jwt_identity()
    try:
        user_oid = ObjectId(user_id)
        lesson_oid = ObjectId(lesson_id)
        item_oid = ObjectId(item_id)
    except (InvalidId, TypeError):
        return jsonify({"error": "Invalid id"}), 400

    lesson = db.lessons.find_one({"_id": lesson_oid}, {"items": 1})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404
    lesson_item_ids = {item["_id"] for item in lesson.get("items", []) if item.get("_id")}
    if item_oid not in lesson_item_ids:
        return jsonify({"error": "Sign not found in this lesson"}), 404

    data = request.get_json(silent=True) or {}
    learned = data.get("learned", True)
    if not isinstance(learned, bool):
        return jsonify({"error": "'learned' must be a boolean"}), 400

    now = _now()
    existing = progress_col.find_one({"user_id": user_oid, "lesson_id": lesson_oid})
    already = bool(existing) and item_oid in existing.get("completed_items", [])

    progress_col.update_one(
        {"user_id": user_oid, "lesson_id": lesson_oid},
        {
            ("$addToSet" if learned else "$pull"): {"completed_items": item_oid},
            "$set": {"updated_at": now},
            "$setOnInsert": {"created_at": now},
        },
        upsert=True,
    )
    doc = progress_col.find_one({"user_id": user_oid, "lesson_id": lesson_oid})
    done = set(doc.get("completed_items", [])) & lesson_item_ids
    completed = bool(lesson_item_ids) and done == lesson_item_ids
    progress_col.update_one(
        {"_id": doc["_id"]},
        {"$set": {"completed": completed, "completed_at": now if completed else None}},
    )

    if learned and not already:
        events_col.insert_one(
            {"user_id": user_oid, "lesson_id": lesson_oid, "item_id": item_oid, "learned_at": now}
        )
    elif not learned:
        events_col.delete_many({"user_id": user_oid, "lesson_id": lesson_oid, "item_id": item_oid})

    return jsonify(build_summary(user_id, _tz_offset()))


@progress_bp.put("/api/progress/lessons/<lesson_id>")
@jwt_required()
def set_lesson_learned(lesson_id):
    user_id = get_jwt_identity()
    try:
        user_oid = ObjectId(user_id)
        lesson_oid = ObjectId(lesson_id)
    except (InvalidId, TypeError):
        return jsonify({"error": "Invalid id"}), 400

    lesson = db.lessons.find_one({"_id": lesson_oid}, {"items": 1})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404
    if lesson.get("items"):
        return jsonify({"error": "This lesson has signs. Mark each sign instead."}), 400

    learned = (request.get_json(silent=True) or {}).get("learned", True)
    if not isinstance(learned, bool):
        return jsonify({"error": "'learned' must be a boolean"}), 400

    now = _now()
    existing = progress_col.find_one({"user_id": user_oid, "lesson_id": lesson_oid})
    already = bool(existing) and bool(existing.get("completed"))

    progress_col.update_one(
        {"user_id": user_oid, "lesson_id": lesson_oid},
        {
            "$set": {
                "completed": learned,
                "completed_at": now if learned else None,
                "updated_at": now,
            },
            "$setOnInsert": {"created_at": now, "completed_items": []},
        },
        upsert=True,
    )

    if learned and not already:
        events_col.insert_one(
            {"user_id": user_oid, "lesson_id": lesson_oid, "item_id": None, "learned_at": now}
        )
    elif not learned:
        events_col.delete_many({"user_id": user_oid, "lesson_id": lesson_oid, "item_id": None})

    return jsonify(build_summary(user_id, _tz_offset()))