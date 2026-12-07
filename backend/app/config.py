
import os
from dotenv import load_dotenv

load_dotenv()

DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
DB_PORT = int(os.getenv("DB_PORT", "3310"))
DB_NAME = os.getenv("DB_NAME", "st_hubert_analytics")
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
# Set to 1 only for an intentionally empty, read-only preview environment.
# The full synthetic-data API mode is the default.
EMPTY_PREVIEW = os.getenv("STHUBERT_EMPTY_PREVIEW", "0") == "1"
