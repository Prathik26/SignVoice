from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from db import db
from admin import admin_required

feedback_bp = Blueprint("feedback", __name__)

VALID_CATEGORIES = {"bug", "suggestion", "other"}


def feedback_to_dict(fb):
    return {
        "id": str(fb["_id"]),
        "category": fb.get("category", "other"),
        "message": fb.get("message", ""),
        "user_name": fb.get("user_name", ""),
        "user_email": fb.get("user_email", ""),
        "status": fb.get("status", "open"),
        "created_at": fb["created_at"].isoformat(),
    }


# ---------- User-facing: submit feedback ----------

@feedback_bp.post("")
@jwt_required()
def submit_feedback():
    user_id = get_jwt_identity()
    user = db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json(silent=True) or {}
    category = (data.get("category") or "").strip().lower()
    message = (data.get("message") or "").strip()

    if category not in VALID_CATEGORIES:
        return jsonify({"error": "Category must be bug, suggestion, or other"}), 400
    if not message:
        return jsonify({"error": "Message is required"}), 400

    doc = {
        "category": category,
        "message": message,
        "user_id": user["_id"],
        "user_name": user["name"],
        "user_email": user["email"],
        "status": "open",
        "created_at": datetime.utcnow(),
    }
    result = db.feedback.insert_one(doc)
    doc["_id"] = result.inserted_id
    return jsonify({"feedback": feedback_to_dict(doc)}), 201


# ---------- Admin: review feedback ----------

@feedback_bp.get("/admin")
@jwt_required()
@admin_required
def list_feedback():
    items = db.feedback.find().sort("created_at", -1)
    return jsonify({"feedback": [feedback_to_dict(f) for f in items]}), 200


@feedback_bp.put("/admin/<feedback_id>")
@jwt_required()
@admin_required
def update_feedback_status(feedback_id):
    data = request.get_json(silent=True) or {}
    status = (data.get("status") or "").strip().lower()
    if status not in {"open", "resolved"}:
        return jsonify({"error": "Status must be open or resolved"}), 400

    try:
        oid = ObjectId(feedback_id)
    except InvalidId:
        return jsonify({"error": "Invalid feedback id"}), 400

    db.feedback.update_one({"_id": oid}, {"$set": {"status": status}})
    item = db.feedback.find_one({"_id": oid})
    if not item:
        return jsonify({"error": "Feedback not found"}), 404
    return jsonify({"feedback": feedback_to_dict(item)}), 200


@feedback_bp.delete("/admin/<feedback_id>")
@jwt_required()
@admin_required
def delete_feedback(feedback_id):
    try:
        oid = ObjectId(feedback_id)
    except InvalidId:
        return jsonify({"error": "Invalid feedback id"}), 400
    result = db.feedback.delete_one({"_id": oid})
    if result.deleted_count == 0:
        return jsonify({"error": "Feedback not found"}), 404
    return jsonify({"message": "Feedback deleted"}), 200