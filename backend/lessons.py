from flask import Blueprint, request, jsonify, send_file
from bson import ObjectId
import io
from db import db, fs

lessons_bp = Blueprint('lessons', __name__)


@lessons_bp.route('', methods=['GET'])
def get_lessons():
    """List all lessons (id, title, module) — used to populate the admin dropdown."""
    lessons = db.lessons.find({}, {"title": 1, "module": 1})
    return jsonify([{
        "id": str(l["_id"]),
        "title": l["title"],
        "module": l.get("module", "")
    } for l in lessons])


@lessons_bp.route('/<lesson_id>/upload-image', methods=['POST'])
def upload_lesson_image(lesson_id):
    """Upload one image for a lesson, stored via GridFS."""
    file = request.files.get('image')
    order = request.form.get('order', 1)

    if not file:
        return jsonify({"error": "No image provided"}), 400

    file_id = fs.put(
        file.read(),
        filename=file.filename,
        content_type=file.content_type,
        lesson_id=ObjectId(lesson_id),
        order=int(order)
    )

    db.lessons.update_one(
        {"_id": ObjectId(lesson_id)},
        {"$push": {"image_ids": file_id}}
    )

    return jsonify({"image_id": str(file_id)}), 201


@lessons_bp.route('/<lesson_id>/images', methods=['GET'])
def get_lesson_images(lesson_id):
    """List all image ids/orders for a lesson, sorted by step order."""
    files = db.fs.files.find({"lesson_id": ObjectId(lesson_id)}).sort("order", 1)
    return jsonify([{
        "image_id": str(f["_id"]),
        "order": f.get("order", 1)
    } for f in files])


@lessons_bp.route('/image/<image_id>', methods=['GET'])
def get_image(image_id):
    """Serve a single image's raw bytes by its GridFS file id."""
    try:
        grid_out = fs.get(ObjectId(image_id))
    except Exception:
        return jsonify({"error": "Not found"}), 404

    return send_file(
        io.BytesIO(grid_out.read()),
        mimetype=grid_out.content_type,
        download_name=grid_out.filename
    )