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
        conn.execute(text("""
            ALTER TABLE site_settings
                ADD COLUMN IF NOT EXISTS logo_url TEXT,
                ADD COLUMN IF NOT EXISTS header_phone VARCHAR(80),
                ADD COLUMN IF NOT EXISTS header_email VARCHAR(255),
                ADD COLUMN IF NOT EXISTS footer_address TEXT,
                ADD COLUMN IF NOT EXISTS footer_map_embed TEXT
        """))
