from flask import Blueprint, request, jsonify, send_file
from bson import ObjectId
from bson.errors import InvalidId
import io
from flask_jwt_extended import jwt_required, get_jwt_identity
from db import db, fs

# Registered with url_prefix="/api/admin" in app.py, alongside your existing
# admin_bp — so this route ends up at /api/admin/upload-image.
admin_images_bp = Blueprint('admin_images', __name__)

# Registered with url_prefix="/api" in app.py — public, no auth needed to
# view an image, same as any other static image URL would behave.
images_bp = Blueprint('images', __name__)


def _current_user_is_admin():
    """Matches this project's auth pattern: flask_jwt_extended for identity,
    then a manual is_admin lookup on the user document — same check your
    admin_bp routes presumably already do inline."""
    user_id = get_jwt_identity()
    try:
        user = db.users.find_one({"_id": ObjectId(user_id)})
    except InvalidId:
        return False
    return bool(user and user.get("is_admin", False))


@admin_images_bp.route('/upload-image', methods=['POST'])
@jwt_required()
def upload_image():
    """Generic image upload — not tied to a lesson id yet. Used for both the
    lesson cover image and per-item images while the admin is still filling
    out the New/Edit lesson form (before the lesson itself is saved)."""
    if not _current_user_is_admin():
        return jsonify({"error": "Admin access required"}), 403

    file = request.files.get('image')
    if not file:
        return jsonify({"error": "No image provided"}), 400

    file_id = fs.put(
        file.read(),
        filename=file.filename,
        content_type=file.content_type,
    )
    return jsonify({"id": str(file_id)}), 201


@images_bp.route('/images/<image_id>', methods=['GET'])
def serve_image(image_id):
    """Public — serves the raw image bytes."""
    try:
        grid_out = fs.get(ObjectId(image_id))
    except Exception:
        return jsonify({"error": "Not found"}), 404

    return send_file(
        io.BytesIO(grid_out.read()),
        mimetype=grid_out.content_type,
        download_name=grid_out.filename,
    )