from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from datetime import timedelta
import os

from indexes import ensure_indexes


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
    from progress import progress_bp
    from lessons import content_bp   # learner lessons + image upload/serve (replaces lessons_bp, admin_images_bp, images_bp)

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(feedback_bp, url_prefix="/api/feedback")
    app.register_blueprint(content_bp, url_prefix="/api")
    app.register_blueprint(progress_bp, url_prefix="/api/progress")
    app.register_blueprint(progress_bp, url_prefix="/api/progress")

    # --- Mongo indexes (idempotent, run at startup) ---
    ensure_indexes()

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True, port=5000)