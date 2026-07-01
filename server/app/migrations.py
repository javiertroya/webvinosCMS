from sqlalchemy import text
from app.db import engine


def run_migrations():
    with engine.begin() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS media_categories (
                id         SERIAL PRIMARY KEY,
                name       VARCHAR(100) NOT NULL,
                slug       VARCHAR(100) NOT NULL UNIQUE,
                created_at TIMESTAMPTZ DEFAULT now()
            )
        """))
        conn.execute(text("""
            ALTER TABLE media
                ADD COLUMN IF NOT EXISTS category_id INTEGER
                    REFERENCES media_categories(id) ON DELETE SET NULL
        """))
