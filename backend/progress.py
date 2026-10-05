from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from db import db

# Register in app.py:
#   from progress import progress_bp
#   app.register_blueprint(progress_bp, url_prefix="/api/progress")
progress_bp = Blueprint("progress", __name__)


def _summary(user_oid):
    """Per-lesson progress for this user plus totals for the dashboard.
    Only counts signs that still exist (deleted items never inflate the numbers)."""
    lessons = {str(l["_id"]): l for l in db.lessons.find({}, {"items": 1})}
    item_ids = {
        lid: {str(i["_id"]) for i in l.get("items", []) if i.get("_id")}
        for lid, l in lessons.items()
    }
    # A lesson with no signs inside (e.g. the word lessons) counts as one unit that is learned as a whole
    total_signs = sum(max(len(ids), 1) for ids in item_ids.values())

    progress, signs_learned, lessons_completed = {}, 0, 0
    for doc in db.progress.find({"user_id": user_oid}):
        lid = str(doc["lesson_id"])
        if lid not in item_ids:
            continue  # lesson was deleted
        if item_ids[lid]:
            done = [str(i) for i in doc.get("completed_items", []) if str(i) in item_ids[lid]]
            completed = len(done) == len(item_ids[lid])
            signs_learned += len(done)
        else:
            done = []
            completed = bool(doc.get("completed"))
            signs_learned += 1 if completed else 0
        progress[lid] = {"completed_items": done, "completed": completed}
        lessons_completed += 1 if completed else 0

    return {
        "progress": progress,
        "signs_learned": signs_learned,
        "total_signs": total_signs,
        "lessons_completed": lessons_completed,
    }


def _user_oid():
    try:
        return ObjectId(get_jwt_identity())
    except InvalidId:
        return None


@progress_bp.get("")
@jwt_required()
def get_progress():
    uid = _user_oid()
    if not uid:
        return jsonify({"error": "Invalid token"}), 401
    return jsonify(_summary(uid)), 200


@progress_bp.put("/lessons/<lesson_id>/items/<item_id>")
@jwt_required()
def set_item_learned(lesson_id, item_id):
    """Body: {"learned": true|false}. Marks one sign as learned (or un-learned)."""
    uid = _user_oid()
    if not uid:
        return jsonify({"error": "Invalid token"}), 401

    try:
        lesson_oid = ObjectId(lesson_id)
        item_oid = ObjectId(item_id)
    except InvalidId:
        return jsonify({"error": "Invalid id"}), 400

    lesson = db.lessons.find_one({"_id": lesson_oid}, {"items": 1})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404
    lesson_item_ids = {i["_id"] for i in lesson.get("items", []) if i.get("_id")}
    if item_oid not in lesson_item_ids:
        return jsonify({"error": "Sign not found in this lesson"}), 404

    data = request.get_json(silent=True) or {}
    learned = bool(data.get("learned", True))
    now = datetime.utcnow()

    db.progress.update_one(
        {"user_id": uid, "lesson_id": lesson_oid},
        {
            ("$addToSet" if learned else "$pull"): {"completed_items": item_oid},
            "$set": {"updated_at": now},
            "$setOnInsert": {"created_at": now},
        },
        upsert=True,
    )

    doc = db.progress.find_one({"user_id": uid, "lesson_id": lesson_oid})
    done = set(doc.get("completed_items", [])) & lesson_item_ids
    completed = bool(lesson_item_ids) and done == lesson_item_ids
    db.progress.update_one(
        {"_id": doc["_id"]},
        {"$set": {"completed": completed, "completed_at": now if completed else None}},
    )

    return jsonify(_summary(uid)), 200


@progress_bp.put("/lessons/<lesson_id>")
@jwt_required()
def set_lesson_learned(lesson_id):
    """Body: {"learned": true|false}. For lessons that have no signs inside
    (word lessons): mark the whole lesson as learned or not."""
    uid = _user_oid()
    if not uid:
        return jsonify({"error": "Invalid token"}), 401
    try:
        lesson_oid = ObjectId(lesson_id)
    except InvalidId:
        return jsonify({"error": "Invalid id"}), 400

    lesson = db.lessons.find_one({"_id": lesson_oid}, {"items": 1})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404
    if lesson.get("items"):
        return jsonify({"error": "This lesson has signs. Mark each sign instead."}), 400

    learned = bool((request.get_json(silent=True) or {}).get("learned", True))
    now = datetime.utcnow()
    db.progress.update_one(
        {"user_id": uid, "lesson_id": lesson_oid},
        {
            "$set": {"completed": learned, "completed_at": now if learned else None, "updated_at": now},
            "$setOnInsert": {"created_at": now, "completed_items": []},
        },
        upsert=True,
    )
    return jsonify(_summary(uid)), 200