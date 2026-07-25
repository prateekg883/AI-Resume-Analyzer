"""
AI Resume Analyzer — Flask Backend Entry Point
AI Powered Career Intelligence Platform
"""

import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv

load_dotenv()


def create_app():
    """Application factory pattern for Flask app creation."""
    app = Flask(__name__)

    # ─── Configuration ────────────────────────────────────────────────────────
    app.config["JWT_SECRET_KEY"] = os.getenv(
        "JWT_SECRET_KEY", "dev-secret-key-change-in-prod"
    )
    if os.getenv("VERCEL"):
        app.config["UPLOAD_FOLDER"] = "/tmp/uploads"
    else:
        app.config["UPLOAD_FOLDER"] = os.getenv("UPLOAD_FOLDER", "uploads")
    app.config["MAX_CONTENT_LENGTH"] = int(
        os.getenv("MAX_CONTENT_LENGTH", 16 * 1024 * 1024)
    )
    app.config["ALLOWED_EXTENSIONS"] = {"pdf", "docx"}

    # ─── CORS ─────────────────────────────────────────────────────────────────
    # In production set CORS_ORIGIN=https://your-frontend-domain.com
    # In development it defaults to all origins so localhost:3000 works
    cors_origin = os.getenv("CORS_ORIGIN", "*")
    CORS(app, resources={r"/api/*": {"origins": cors_origin}})

    # ─── Extensions ───────────────────────────────────────────────────────────
    JWTManager(app)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    # ─── Register Blueprints ──────────────────────────────────────────────────
    from routes.auth_routes import auth_bp
    from routes.resume_routes import resume_bp
    from routes.analysis_routes import analysis_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(resume_bp, url_prefix="/api")
    app.register_blueprint(analysis_bp, url_prefix="/api")

    # ─── Health Check ─────────────────────────────────────────────────────────
    @app.route("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "app": "AI Resume Analyzer",
            "version": "2.0.0",
            "environment": os.getenv("FLASK_ENV", "development"),
        }), 200

    # ─── JSON Error Handlers ──────────────────────────────────────────────────
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"success": False, "message": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"success": False, "message": "Method not allowed."}), 405

    @app.errorhandler(413)
    def file_too_large(e):
        return jsonify({
            "success": False,
            "message": "File too large. Maximum allowed size is 16 MB.",
        }), 413

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"success": False, "message": "Internal server error."}), 500

    return app


if __name__ == "__main__":
    app = create_app()
    debug = os.getenv("FLASK_DEBUG", "True").lower() == "true"
    app.run(debug=debug, host="0.0.0.0", port=5000)
