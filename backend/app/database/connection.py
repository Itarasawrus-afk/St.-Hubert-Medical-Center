
import json
import os
import ssl
from pathlib import Path

from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker
from app.config import (
    DB_HOST,
    DB_PORT,
    DB_NAME,
    DB_USER,
    DB_PASSWORD
)

credentials = os.getenv("STHUBERT_DB_CONFIG")
connect_args = {}
if credentials:
    settings = json.loads(Path(credentials).read_text(encoding="utf-8"))
    DATABASE_URL = URL.create("mysql+pymysql", username=settings["user"],
                              password=settings["password"], host=settings["host"],
                              port=settings["port"], database=settings["database"])
    connect_args["ssl"] = ssl.create_default_context(cafile="/etc/sthubertmc/rds-ca.pem")
else:
    DATABASE_URL = URL.create("mysql+pymysql", username=DB_USER, password=DB_PASSWORD,
                              host=DB_HOST, port=DB_PORT, database=DB_NAME)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
    connect_args=connect_args,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


def test_connection():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT DATABASE()"))
        return result.scalar()
