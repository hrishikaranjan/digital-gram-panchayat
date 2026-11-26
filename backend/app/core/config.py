import os
from dotenv import load_dotenv
load_dotenv()

class Settings:
    DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg2://postgres:postgres@localhost:5432/digital_gram_panchayat")
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-secret-change-me")
    TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "480"))
    CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")]
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
    MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "5")) * 1024 * 1024
    UPLOAD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "uploads"))
    # Configurable emergency contacts. 100/101/108/112 are India's national numbers;
    # local entries are SAMPLE placeholders - replace with verified local numbers.
    EMERGENCY = [
        {"name": "Police", "number": "100", "note": "National number - verify locally"},
        {"name": "Ambulance", "number": "108", "note": "National number - verify locally"},
        {"name": "Fire Services", "number": "101", "note": "National number - verify locally"},
        {"name": "Unified Emergency", "number": "112", "note": "National number - verify locally"},
        {"name": "Nearest Hospital", "number": "SAMPLE-0000", "note": "Sample entry. Replace with a real contact"},
        {"name": "Gram Panchayat Office", "number": "SAMPLE-0001", "note": "Sample entry. Replace with a real contact"},
    ]
settings = Settings()
