"""
SignVoice - Contact module (backend)

Register in app.py (no url_prefix, routes already start with /api/contact):
    from contact import contact_bp
    app.register_blueprint(contact_bp)

    POST   /api/contact                public  {name, email, message}
    GET    /api/contact/admin          admin   list messages
    PUT    /api/contact/admin/<id>     admin   {"status": "open" | "resolved"}
    DELETE /api/contact/admin/<id>     admin   delete a message
"""
import re
import time
from collections import defaultdict, deque
from datetime import datetime

from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from db import db

contact_bp = Blueprint("contact", __name__)
messages_col = db["contact_messages"]

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

# Very small in-memory limiter: 5 messages per IP per hour (resets on server restart)
_MAX_PER_HOUR = 5
_hits = defaultdict(deque)


def _rate_limited(ip):
    now = time.time()
    q = _hits[ip]
    while q and now - q[0] > 3600:
        q.popleft()
    if len(q) >= _MAX_PER_HOUR:
        return True
    q.append(now)
    return False


def _is_admin():
    try:
        user = db.users.find_one({"_id": ObjectId(get_jwt_identity())}, {"is_admin": 1})
    except (InvalidId, TypeError):
        return False
    return bool(user and user.get("is_admin"))


def _to_dict(doc):
    return {
        "id": str(doc["_id"]),
        "name": doc["name"],
        "email": doc["email"],
        "message": doc["message"],
        "status": doc.get("status", "open"),
        "created_at": doc["created_at"].isoformat() + "Z",
    }


@contact_bp.post("/api/contact")
def send_message():
    data = request.get_json(silent=True) or {}

    # hidden "website" field: real people leave it empty, bots fill it in
    if data.get("website"):
        return jsonify({"message": "Thanks, we got your message."}), 201

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    message = (data.get("message") or "").strip()

    if not name or len(name) > 100:
        return jsonify({"error": "Please enter your name"}), 400
    if not EMAIL_RE.match(email) or len(email) > 200:
        return jsonify({"error": "Enter a valid email address"}), 400
    if len(message) < 5:
        return jsonify({"error": "Please write a short message"}), 400
    if len(message) > 2000:
        return jsonify({"error": "Message is too long (2000 characters max)"}), 400

    if _rate_limited(request.remote_addr or "unknown"):
        return jsonify({"error": "Too many messages. Please try again later."}), 429

    messages_col.insert_one(
        {
            "name": name,
            "email": email,
            "message": message,
            "status": "open",
            "created_at": datetime.utcnow(),
        }
    )
    return jsonify({"message": "Thanks, we got your message."}), 201


@contact_bp.get("/api/contact/admin")
@jwt_required()
def list_messages():
    if not _is_admin():
        return jsonify({"error": "Admins only"}), 403
    docs = messages_col.find().sort("created_at", -1)
    return jsonify({"messages": [_to_dict(d) for d in docs]})


@contact_bp.put("/api/contact/admin/<message_id>")
@jwt_required()
def update_message(message_id):
    if not _is_admin():
        return jsonify({"error": "Admins only"}), 403
    status = (request.get_json(silent=True) or {}).get("status")
    if status not in ("open", "resolved"):
        return jsonify({"error": "Invalid status"}), 400
    try:
        oid = ObjectId(message_id)
    except InvalidId:
        return jsonify({"error": "Invalid id"}), 400
    result = messages_col.update_one({"_id": oid}, {"$set": {"status": status}})
    if not result.matched_count:
        return jsonify({"error": "Message not found"}), 404
    return jsonify({"ok": True})


@contact_bp.delete("/api/contact/admin/<message_id>")
@jwt_required()
def delete_message(message_id):
    if not _is_admin():
        return jsonify({"error": "Admins only"}), 403
    try:
        oid = ObjectId(message_id)
    except InvalidId:
        return jsonify({"error": "Invalid id"}), 400
    messages_col.delete_one({"_id": oid})
    return jsonify({"ok": True})