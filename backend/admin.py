from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

admin_bp = Blueprint("admin", __name__)


@admin_bp.get("/stats")
@jwt_required()
def stats():
    return jsonify({"status": "ok", "message": "Admin API placeholder"}), 200
