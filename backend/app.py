from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from datetime import timedelta
import os

from db import db as mongo_db


def create_app():
    app = Flask(__name__)

    # --- Config ---
    app.config["JWT_SECRET_KEY"] = os.environ.get(
        "JWT_SECRET_KEY", "dev-secret-change-this"
    )
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=7)

    # --- Extensions ---
    JWTManager(app)

    CORS(
        app,
        resources={r"/api/*": {"origins": ["http://localhost:5173", "http://localhost:5174"]}},
        supports_credentials=True,
    )

    # --- Blueprints ---
    from auth import auth_bp
    from admin import admin_bp
    from feedback import feedback_bp
    from lessons import lessons_bp
    from admin_images import admin_images_bp, images_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(feedback_bp, url_prefix="/api/feedback")
    app.register_blueprint(lessons_bp, url_prefix="/api/lessons")
    app.register_blueprint(admin_images_bp, url_prefix="/api/admin")
    app.register_blueprint(images_bp, url_prefix="/api")

    # --- Mongo indexes (run once at startup) ---
    try:
        mongo_db.users.create_index("email", unique=True)
    except Exception:
        pass

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True, port=5000)