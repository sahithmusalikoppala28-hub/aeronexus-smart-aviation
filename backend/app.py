import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from sqlalchemy import event, inspect, text
from sqlalchemy.engine import Engine

from config import Config
from models import db
from routes.api import api_bp
from seed import seed_database

_DESKTOP_AERONEXUS_DIR = os.path.abspath(
    os.path.join(os.path.expanduser("~"), "Desktop", "aeronexus")
)
_WORKSPACE_AERONEXUS_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "aeronexus")
)
STATIC_AERONEXUS_DIR = (
    _DESKTOP_AERONEXUS_DIR
    if os.path.isfile(os.path.join(_DESKTOP_AERONEXUS_DIR, "index.html"))
    else _WORKSPACE_AERONEXUS_DIR
)


@event.listens_for(Engine, "connect")
def _set_sqlite_pragma(dbapi_connection, _connection_record):
    """Enable WAL journaling and foreign keys for restart-safe SQLite durability."""
    cursor = dbapi_connection.cursor()
    try:
        cursor.execute("PRAGMA journal_mode=WAL;")
        cursor.execute("PRAGMA synchronous=NORMAL;")
        cursor.execute("PRAGMA foreign_keys=ON;")
    finally:
        cursor.close()


def _ensure_baggage_columns():
    """Safely add extended baggage columns if an existing SQLite DB was created earlier."""
    inspector = inspect(db.engine)
    if "baggage" not in inspector.get_table_names():
        return
    existing = {col["name"] for col in inspector.get_columns("baggage")}
    alterations = {
        "pnr": "VARCHAR(20)",
        "sortation_belt": "VARCHAR(40)",
        "current_stage": "VARCHAR(80)",
        "weight_kg": "FLOAT",
    }
    for col_name, col_type in alterations.items():
        if col_name not in existing:
            db.session.execute(text(f"ALTER TABLE baggage ADD COLUMN {col_name} {col_type}"))

    legacy_status_map = {
        "Transfer Hold": "Rerouting",
        "Offload Required": "Exception",
        "Sorting Delayed": "Delayed",
        "Transfer Alert": "In Transit",
    }
    for old_status, new_status in legacy_status_map.items():
        db.session.execute(
            text("UPDATE baggage SET status = :new_s WHERE status = :old_s"),
            {"new_s": new_status, "old_s": old_status},
        )
    db.session.commit()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    db.init_app(app)
    app.register_blueprint(api_bp)

    @app.route("/", methods=["GET"])
    def serve_root():
        if os.path.isdir(STATIC_AERONEXUS_DIR):
            target = "index.html" if os.path.isfile(os.path.join(STATIC_AERONEXUS_DIR, "index.html")) else "baggage.html"
            return send_from_directory(STATIC_AERONEXUS_DIR, target)
        return {"service": "AeroNexus Backend", "health": "/api/health"}

    @app.route("/<path:filename>", methods=["GET"])
    def serve_static_frontend(filename):
        if filename.startswith("api/"):
            return {"error": "Not found"}, 404
        full_path = os.path.join(STATIC_AERONEXUS_DIR, filename)
        if os.path.isfile(full_path):
            return send_from_directory(STATIC_AERONEXUS_DIR, filename)
        return {"error": "Resource not found"}, 404

    with app.app_context():
        db.create_all()
        _ensure_baggage_columns()
        seed_database()

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True, use_reloader=False)
