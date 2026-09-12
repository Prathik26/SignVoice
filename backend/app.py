from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from datetime import timedelta
import os


def create_app():
    app = Flask(__name__)

    # --- Config ---
    app.config["JWT_SECRET_KEY"] = os.environ.get(
        "JWT_SECRET_KEY", "dev-secret-change-this"
    )
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=7)

    # --- Extensions ---
    JWTManager(app)

    # Allow the Vite dev server to call this API (adjust the port if yours differs)
    CORS(
        app,
        resources={r"/api/*": {"origins": ["http://localhost:5173", "http://localhost:5174"]}},
        supports_credentials=True,
    )

    # --- Blueprints ---
    from auth import auth_bp
    app.register_blueprint(auth_bp, url_prefix="/api/auth")

    from admin import admin_bp
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    from feedback import feedback_bp
    app.register_blueprint(feedback_bp, url_prefix="/api/feedback")

    from lessons import lessons_bp
    app.register_blueprint(lessons_bp, url_prefix="/api/lessons")

    # --- Mongo indexes (run once at startup) ---
    from db import db as mongo_db
    mongo_db.users.create_index("email", unique=True)

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)