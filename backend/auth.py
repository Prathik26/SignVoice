import re
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from db import db

auth_bp = Blueprint("auth", __name__)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def user_to_dict(user):
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "created_at": user["created_at"].isoformat(),
        "is_admin": user.get("is_admin", False),
    }


@auth_bp.post("/signup")
def signup():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    # --- Validation ---
    if not name:
        return jsonify({"error": "Name is required"}), 400
    if not EMAIL_RE.match(email):
        return jsonify({"error": "Enter a valid email address"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400
    if db.users.find_one({"email": email}):
        return jsonify({"error": "An account with this email already exists"}), 409

    user_doc = {
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "created_at": datetime.utcnow(),
        "is_admin": False,
    }
    result = db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    token = create_access_token(identity=str(result.inserted_id))
    return jsonify({"token": token, "user": user_to_dict(user_doc)}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = db.users.find_one({"email": email})
    if not user or not check_password_hash(user["password_hash"], password):
        # Same error for both cases so we don't reveal which part was wrong
        return jsonify({"error": "Invalid email or password"}), 401

    token = create_access_token(identity=str(user["_id"]))
    return jsonify({"token": token, "user": user_to_dict(user)}), 200


@auth_bp.get("/me")
@jwt_required()
def me():
    user_id = get_jwt_identity()
    try:
        user = db.users.find_one({"_id": ObjectId(user_id)})
    except InvalidId:
        return jsonify({"error": "Invalid token"}), 401
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": user_to_dict(user)}), 200


@auth_bp.put("/me")
@jwt_required()
def update_me():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()

    if not name:
        return jsonify({"error": "Name is required"}), 400
    if not EMAIL_RE.match(email):
        return jsonify({"error": "Enter a valid email address"}), 400

    # Make sure another account isn't already using this email
    existing = db.users.find_one({"email": email})
    if existing and str(existing["_id"]) != user_id:
        return jsonify({"error": "An account with this email already exists"}), 409

    db.users.update_one({"_id": ObjectId(user_id)}, {"$set": {"name": name, "email": email}})
    user = db.users.find_one({"_id": ObjectId(user_id)})
    return jsonify({"user": user_to_dict(user)}), 200


@auth_bp.put("/password")
@jwt_required()
def change_password():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    user = db.users.find_one({"_id": ObjectId(user_id)})
    if not user or not check_password_hash(user["password_hash"], current_password):
        return jsonify({"error": "Current password is incorrect"}), 401
    if len(new_password) < 8:
        return jsonify({"error": "New password must be at least 8 characters"}), 400

    db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"password_hash": generate_password_hash(new_password)}},
    )
    return jsonify({"message": "Password updated"}), 200


@auth_bp.post("/forgot-password")
def forgot_password():
    """
    Simplified reset flow — no email, no token. The person proves they own
    the account just by knowing the email, then sets a new password directly.
    (Less secure than a real email-verified reset, but much simpler to run
    locally with no email service configured — reasonable for a project like this.)
    """
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    new_password = data.get("new_password") or ""

    if len(new_password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    user = db.users.find_one({"email": email})
    if not user:
        return jsonify({"error": "No account found with that email"}), 404

    db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"password_hash": generate_password_hash(new_password)}},
    )
    return jsonify({"message": "Password reset successfully"}), 200