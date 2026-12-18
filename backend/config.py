import os
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INSTANCE_DIR = os.path.join(BASE_DIR, "instance")
os.makedirs(INSTANCE_DIR, exist_ok=True)

load_dotenv(os.path.join(BASE_DIR, ".env"))


def _resolve_database_uri() -> str:
    raw_url = (os.getenv("DATABASE_URL") or "").strip()
    if not raw_url:
        db_path = os.path.join(INSTANCE_DIR, "aeronexus.db").replace("\\", "/")
        return f"sqlite:///{db_path}"

    if raw_url.startswith("sqlite:///") and not raw_url.startswith("sqlite:////"):
        rel_name = raw_url[len("sqlite:///"):]
        # Keep existing instance/aeronexus.db path regardless of working directory
        if not os.path.isabs(rel_name):
            if rel_name.startswith("instance/") or rel_name.startswith("instance\\"):
                abs_path = os.path.join(BASE_DIR, rel_name)
            else:
                abs_path = os.path.join(INSTANCE_DIR, rel_name)
            return f"sqlite:///{os.path.abspath(abs_path).replace(os.sep, '/')}"
    return raw_url


class Config:
    """Application configuration loaded from environment variables."""

    SECRET_KEY = os.getenv("SECRET_KEY", "aeronexus-dev-secret")
    SQLALCHEMY_DATABASE_URI = _resolve_database_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    # Optional external integrations
    WEATHER_API_KEY = os.getenv("WEATHER_API_KEY", "")
    AVIATION_API_KEY = os.getenv("AVIATION_API_KEY", "")
    WHATSAPP_ACCESS_TOKEN = os.getenv("WHATSAPP_ACCESS_TOKEN", "")
    WHATSAPP_PHONE_ID = os.getenv("WHATSAPP_PHONE_ID", "")
