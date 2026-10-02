import io
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, jsonify, request, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from db import db, fs

# Register ONCE in app.py with url_prefix="/api":
#   from lessons import content_bp
#   app.register_blueprint(content_bp, url_prefix="/api")
#
# Resulting URLs:
#   POST /api/admin/upload-image   (admin only)
#   GET  /api/images/<id>          (public)
#   GET  /api/lessons              (logged-in learners)
#   GET  /api/lessons/<id>         (logged-in learners)
content_bp = Blueprint("content", __name__)

ALLOWED_TYPES = {"image/png", "image/jpeg", "image/gif", "image/webp"}
MAX_BYTES = 5 * 1024 * 1024  # 5 MB


def _is_admin():
    try:
        user = db.users.find_one({"_id": ObjectId(get_jwt_identity())})
    except InvalidId:
        return False
    return bool(user and user.get("is_admin", False))


# ---------- Images (GridFS) ----------

@content_bp.post("/admin/upload-image")
@jwt_required()
def upload_image():
    """Generic upload, not tied to a lesson yet — used while the admin is still
    filling out the New/Edit lesson form. Returns the GridFS id to store as image_id."""
    if not _is_admin():
        return jsonify({"error": "Admin access required"}), 403

    file = request.files.get("image")
    if not file:
        return jsonify({"error": "No image provided"}), 400
    if file.content_type not in ALLOWED_TYPES:
        return jsonify({"error": "Only PNG, JPEG, GIF or WebP images are allowed"}), 400

    data = file.read()
    if len(data) > MAX_BYTES:
        return jsonify({"error": "Image must be 5 MB or smaller"}), 400

    file_id = fs.put(data, filename=file.filename, content_type=file.content_type)
    return jsonify({"id": str(file_id)}), 201


@content_bp.get("/images/<image_id>")
def serve_image(image_id):
    """Public — serves the raw image bytes so <img src="/api/images/<id>"> works."""
    try:
        grid_out = fs.get(ObjectId(image_id))
    except Exception:
        return jsonify({"error": "Not found"}), 404

    resp = send_file(
        io.BytesIO(grid_out.read()),
        mimetype=grid_out.content_type,
        download_name=grid_out.filename,
    )
    resp.headers["Cache-Control"] = "public, max-age=86400"
    return resp


# ---------- Learner lessons (read-only) ----------

def lesson_public(l):
    return {
        "id": str(l["_id"]),
        "title": l["title"],
        "description": l.get("description", ""),
        "content": l.get("content", ""),
        "image_id": l.get("image_id", ""),
        "items": [
            {
                "id": str(i["_id"]) if i.get("_id") else "",
                "label": i.get("label", ""),
                "description": i.get("description", ""),
                "image_id": i.get("image_id", ""),
            }
            for i in l.get("items", [])
        ],
        "order": l.get("order", 0),
    }


@content_bp.get("/lessons")
@jwt_required()
def list_lessons():
    lessons = db.lessons.find().sort("order", 1)
    return jsonify({"lessons": [lesson_public(l) for l in lessons]}), 200


@content_bp.get("/lessons/<lesson_id>")
@jwt_required()
def get_lesson(lesson_id):
    try:
        oid = ObjectId(lesson_id)
    except InvalidId:
        return jsonify({"error": "Invalid lesson id"}), 400
    lesson = db.lessons.find_one({"_id": oid})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404
    return jsonify({"lesson": lesson_public(lesson)}), 200