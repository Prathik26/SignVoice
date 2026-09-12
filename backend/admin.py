from functools import wraps
from datetime import datetime, timedelta
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from db import db
from auth import user_to_dict

admin_bp = Blueprint("admin", __name__)


def admin_required(fn):
    """Runs after @jwt_required() — blocks anyone whose account isn't flagged as admin."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        user = db.users.find_one({"_id": ObjectId(user_id)})
        if not user or not user.get("is_admin", False):
            return jsonify({"error": "Admin access required"}), 403
        return fn(*args, **kwargs)
    return wrapper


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

    # Real signup activity over the last 7 days (this is genuine data,
    # unlike lesson-completion stats which don't exist until Learn/Quiz are built)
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

def lesson_to_dict(lesson):
    return {
        "id": str(lesson["_id"]),
        "title": lesson["title"],
        "description": lesson.get("description", ""),
        "content": lesson.get("content", ""),
        "image_url": lesson.get("image_url", ""),
        "items": lesson.get("items", []),  # [{ "label": "A", "image_url": "...", "description": "..." }, ...]
        "order": lesson.get("order", 0),
        "created_at": lesson["created_at"].isoformat(),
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

    raw_items = data.get("items") or []
    items = [
        {
            "label": (i.get("label") or "").strip(),
            "image_url": (i.get("image_url") or "").strip(),
            "description": (i.get("description") or "").strip(),
        }
        for i in raw_items
        if (i.get("label") or "").strip()
    ]

    lesson_doc = {
        "title": title,
        "description": (data.get("description") or "").strip(),
        "content": (data.get("content") or "").strip(),
        "image_url": (data.get("image_url") or "").strip(),
        "items": items,
        "order": data.get("order", 0),
        "created_at": datetime.utcnow(),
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

    updates = {}
    for field in ["title", "description", "content", "image_url", "order"]:
        if field in data:
            updates[field] = data[field]

    if "items" in data:
        raw_items = data.get("items") or []
        updates["items"] = [
            {
                "label": (i.get("label") or "").strip(),
                "image_url": (i.get("image_url") or "").strip(),
                "description": (i.get("description") or "").strip(),
            }
            for i in raw_items
            if (i.get("label") or "").strip()
        ]

    if not updates:
        return jsonify({"error": "Nothing to update"}), 400

    db.lessons.update_one({"_id": oid}, {"$set": updates})
    lesson = db.lessons.find_one({"_id": oid})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404
    return jsonify({"lesson": lesson_to_dict(lesson)}), 200


@admin_bp.delete("/lessons/<lesson_id>")
@jwt_required()
@admin_required
def delete_lesson(lesson_id):
    try:
        oid = ObjectId(lesson_id)
    except InvalidId:
        return jsonify({"error": "Invalid lesson id"}), 400
    result = db.lessons.delete_one({"_id": oid})
    if result.deleted_count == 0:
        return jsonify({"error": "Lesson not found"}), 404
    return jsonify({"message": "Lesson deleted"}), 200


# ---------- Quiz questions ----------

def question_to_dict(q):
    return {
        "id": str(q["_id"]),
        "question": q["question"],
        "options": q.get("options", []),
        "correct_index": q.get("correct_index", 0),
        "created_at": q["created_at"].isoformat(),
    }


@admin_bp.get("/quiz-questions")
@jwt_required()
@admin_required
def list_questions():
    questions = db.quiz_questions.find().sort("created_at", -1)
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

    question_doc = {
        "question": question,
        "options": [str(o).strip() for o in options],
        "correct_index": correct_index,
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

    if not updates:
        return jsonify({"error": "Nothing to update"}), 400

    db.quiz_questions.update_one({"_id": oid}, {"$set": updates})
    question = db.quiz_questions.find_one({"_id": oid})
    if not question:
        return jsonify({"error": "Question not found"}), 404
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