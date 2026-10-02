from functools import wraps
from datetime import datetime, timedelta
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from db import db, fs
from auth import user_to_dict

# Register with url_prefix="/api/admin" in app.py
admin_bp = Blueprint("admin", __name__)


def admin_required(fn):
    """Runs after @jwt_required() — blocks anyone whose account isn't flagged as admin."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        try:
            user = db.users.find_one({"_id": ObjectId(user_id)})
        except InvalidId:
            user = None
        if not user or not user.get("is_admin", False):
            return jsonify({"error": "Admin access required"}), 403
        return fn(*args, **kwargs)
    return wrapper


def _delete_image(image_id):
    """Best-effort removal of a GridFS file. Ignores blanks / bad ids / missing files."""
    if not image_id:
        return
    try:
        fs.delete(ObjectId(image_id))
    except Exception:
        pass


# ---------- Users ----------

@admin_bp.get("/users")
@jwt_required()
@admin_required
def list_users():
    users = db.users.find().sort("created_at", -1)
    return jsonify({"users": [user_to_dict(u) for u in users]}), 200


# ---------- Reports / analytics ----------

@admin_bp.get("/stats")
@jwt_required()
@admin_required
def stats():
    total_users = db.users.count_documents({})
    total_admins = db.users.count_documents({"is_admin": True})
    total_lessons = db.lessons.count_documents({})
    total_questions = db.quiz_questions.count_documents({})

    week_ago = datetime.utcnow() - timedelta(days=7)
    signups_last_7_days = db.users.count_documents({"created_at": {"$gte": week_ago}})

    return jsonify({
        "total_users": total_users,
        "total_admins": total_admins,
        "total_lessons": total_lessons,
        "total_questions": total_questions,
        "signups_last_7_days": signups_last_7_days,
    }), 200


# ---------- Lessons ----------

def normalize_items(raw_items):
    """Clean the items list from the frontend. Keeps an existing item id when the
    frontend sends one back (so progress records stay valid); otherwise makes a new one."""
    items = []
    for i in raw_items or []:
        label = (i.get("label") or "").strip()
        if not label:
            continue
        existing = i.get("id") or i.get("_id")
        try:
            item_oid = ObjectId(str(existing)) if existing else ObjectId()
        except InvalidId:
            item_oid = ObjectId()
        items.append({
            "_id": item_oid,
            "label": label,
            "description": (i.get("description") or "").strip(),
            "image_id": (i.get("image_id") or "").strip(),
        })
    return items


def lesson_to_dict(lesson):
    return {
        "id": str(lesson["_id"]),
        "title": lesson["title"],
        "description": lesson.get("description", ""),
        "content": lesson.get("content", ""),
        "image_id": lesson.get("image_id", ""),
        "items": [
            {
                "id": str(i["_id"]) if i.get("_id") else "",
                "label": i.get("label", ""),
                "description": i.get("description", ""),
                "image_id": i.get("image_id", ""),
            }
            for i in lesson.get("items", [])
        ],
        "order": lesson.get("order", 0),
        "created_at": lesson["created_at"].isoformat(),
        "updated_at": (lesson.get("updated_at") or lesson["created_at"]).isoformat(),
    }


@admin_bp.get("/lessons")
@jwt_required()
@admin_required
def list_lessons():
    lessons = db.lessons.find().sort("order", 1)
    return jsonify({"lessons": [lesson_to_dict(l) for l in lessons]}), 200


@admin_bp.post("/lessons")
@jwt_required()
@admin_required
def create_lesson():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Title is required"}), 400

    now = datetime.utcnow()
    lesson_doc = {
        "title": title,
        "description": (data.get("description") or "").strip(),
        "content": (data.get("content") or "").strip(),
        "image_id": (data.get("image_id") or "").strip(),
        "items": normalize_items(data.get("items")),
        "order": data.get("order", 0),
        "created_at": now,
        "updated_at": now,
    }
    result = db.lessons.insert_one(lesson_doc)
    lesson_doc["_id"] = result.inserted_id
    return jsonify({"lesson": lesson_to_dict(lesson_doc)}), 201


@admin_bp.put("/lessons/<lesson_id>")
@jwt_required()
@admin_required
def update_lesson(lesson_id):
    data = request.get_json(silent=True) or {}
    try:
        oid = ObjectId(lesson_id)
    except InvalidId:
        return jsonify({"error": "Invalid lesson id"}), 400

    existing = db.lessons.find_one({"_id": oid})
    if not existing:
        return jsonify({"error": "Lesson not found"}), 404

    updates = {}
    for field in ["title", "description", "content", "image_id", "order"]:
        if field in data:
            updates[field] = data[field]

    if "items" in data:
        updates["items"] = normalize_items(data.get("items"))

    if not updates:
        return jsonify({"error": "Nothing to update"}), 400

    updates["updated_at"] = datetime.utcnow()
    db.lessons.update_one({"_id": oid}, {"$set": updates})

    # Clean up images that were replaced or removed
    old_ids = {existing.get("image_id", "")} | {i.get("image_id", "") for i in existing.get("items", [])}
    lesson = db.lessons.find_one({"_id": oid})
    new_ids = {lesson.get("image_id", "")} | {i.get("image_id", "") for i in lesson.get("items", [])}
    for orphan in old_ids - new_ids:
        _delete_image(orphan)

    return jsonify({"lesson": lesson_to_dict(lesson)}), 200


@admin_bp.delete("/lessons/<lesson_id>")
@jwt_required()
@admin_required
def delete_lesson(lesson_id):
    try:
        oid = ObjectId(lesson_id)
    except InvalidId:
        return jsonify({"error": "Invalid lesson id"}), 400

    lesson = db.lessons.find_one({"_id": oid})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404

    db.lessons.delete_one({"_id": oid})

    # No orphans: remove this lesson's images and progress, unlink its quiz questions
    _delete_image(lesson.get("image_id", ""))
    for item in lesson.get("items", []):
        _delete_image(item.get("image_id", ""))
    db.progress.delete_many({"lesson_id": oid})
    db.quiz_questions.update_many({"lesson_id": oid}, {"$set": {"lesson_id": None}})

    return jsonify({"message": "Lesson deleted"}), 200


# ---------- Quiz questions ----------

def question_to_dict(q):
    return {
        "id": str(q["_id"]),
        "question": q["question"],
        "options": q.get("options", []),
        "correct_index": q.get("correct_index", 0),
        "lesson_id": str(q["lesson_id"]) if q.get("lesson_id") else None,
        "created_at": q["created_at"].isoformat(),
    }


def _parse_lesson_id(value):
    """Returns (ObjectId or None, error_response or None)."""
    if not value:
        return None, None
    try:
        oid = ObjectId(value)
    except InvalidId:
        return None, (jsonify({"error": "Invalid lesson id"}), 400)
    if not db.lessons.find_one({"_id": oid}, {"_id": 1}):
        return None, (jsonify({"error": "Lesson not found"}), 404)
    return oid, None


@admin_bp.get("/quiz-questions")
@jwt_required()
@admin_required
def list_questions():
    query = {}
    lesson_id = request.args.get("lesson_id")
    if lesson_id:
        try:
            query["lesson_id"] = ObjectId(lesson_id)
        except InvalidId:
            return jsonify({"error": "Invalid lesson id"}), 400
    questions = db.quiz_questions.find(query).sort("created_at", -1)
    return jsonify({"questions": [question_to_dict(q) for q in questions]}), 200


@admin_bp.post("/quiz-questions")
@jwt_required()
@admin_required
def create_question():
    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()
    options = data.get("options") or []
    correct_index = data.get("correct_index", 0)

    if not question:
        return jsonify({"error": "Question text is required"}), 400
    if len(options) < 2:
        return jsonify({"error": "At least 2 options are required"}), 400
    if not isinstance(correct_index, int) or not (0 <= correct_index < len(options)):
        return jsonify({"error": "correct_index must point to a valid option"}), 400

    lesson_oid, err = _parse_lesson_id(data.get("lesson_id"))
    if err:
        return err

    question_doc = {
        "question": question,
        "options": [str(o).strip() for o in options],
        "correct_index": correct_index,
        "lesson_id": lesson_oid,
        "created_at": datetime.utcnow(),
    }
    result = db.quiz_questions.insert_one(question_doc)
    question_doc["_id"] = result.inserted_id
    return jsonify({"question": question_to_dict(question_doc)}), 201


@admin_bp.put("/quiz-questions/<question_id>")
@jwt_required()
@admin_required
def update_question(question_id):
    data = request.get_json(silent=True) or {}
    try:
        oid = ObjectId(question_id)
    except InvalidId:
        return jsonify({"error": "Invalid question id"}), 400

    updates = {}
    for field in ["question", "options", "correct_index"]:
        if field in data:
            updates[field] = data[field]

    if "lesson_id" in data:
        lesson_oid, err = _parse_lesson_id(data.get("lesson_id"))
        if err:
            return err
        updates["lesson_id"] = lesson_oid

    if not updates:
        return jsonify({"error": "Nothing to update"}), 400

    # Validate the final shape of the question, not just the changed fields
    current = db.quiz_questions.find_one({"_id": oid})
    if not current:
        return jsonify({"error": "Question not found"}), 404
    options = updates.get("options", current.get("options", []))
    correct_index = updates.get("correct_index", current.get("correct_index", 0))
    if len(options) < 2:
        return jsonify({"error": "At least 2 options are required"}), 400
    if not isinstance(correct_index, int) or not (0 <= correct_index < len(options)):
        return jsonify({"error": "correct_index must point to a valid option"}), 400

    db.quiz_questions.update_one({"_id": oid}, {"$set": updates})
    question = db.quiz_questions.find_one({"_id": oid})
    return jsonify({"question": question_to_dict(question)}), 200


@admin_bp.delete("/quiz-questions/<question_id>")
@jwt_required()
@admin_required
def delete_question(question_id):
    try:
        oid = ObjectId(question_id)
    except InvalidId:
        return jsonify({"error": "Invalid question id"}), 400
    result = db.quiz_questions.delete_one({"_id": oid})
    if result.deleted_count == 0:
        return jsonify({"error": "Question not found"}), 404
    return jsonify({"message": "Question deleted"}), 200