from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from db import db
from admin import lesson_to_dict

lessons_bp = Blueprint("lessons", __name__)


@lessons_bp.get("")
@jwt_required()
def list_lessons_public():
    """Any logged-in user can view the lesson list — not admin-only."""
    lessons = db.lessons.find().sort("order", 1)
    return jsonify({"lessons": [lesson_to_dict(l) for l in lessons]}), 200


@lessons_bp.get("/<lesson_id>")
@jwt_required()
def get_lesson_public(lesson_id):
    try:
        oid = ObjectId(lesson_id)
    except InvalidId:
        return jsonify({"error": "Invalid lesson id"}), 400
    lesson = db.lessons.find_one({"_id": oid})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404
    return jsonify({"lesson": lesson_to_dict(lesson)}), 200