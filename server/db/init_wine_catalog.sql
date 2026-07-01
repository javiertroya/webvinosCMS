CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    label VARCHAR(100) NOT NULL
);

INSERT INTO roles (name, label) VALUES
    ('admin', 'Administrador'),
    ('upct', 'Equipo interno'),
    ('external', 'Cliente')
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    cif VARCHAR(50) NOT NULL UNIQUE,
    address TEXT,
    phone VARCHAR(50),
    role_id INTEGER NOT NULL REFERENCES roles(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_approved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pages (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'published',
    "order" INTEGER NOT NULL DEFAULT 100,
    requires_auth BOOLEAN NOT NULL DEFAULT FALSE,
    seo_title VARCHAR(255),
    seo_description TEXT,
    seo_og_image TEXT,
    seo_canonical TEXT,
    page_color VARCHAR(50),
    components JSONB NOT NULL DEFAULT '[]'::jsonb,
    header_slides JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS nav_items (
    id SERIAL PRIMARY KEY,
    page_id INTEGER NOT NULL UNIQUE REFERENCES pages(id) ON DELETE CASCADE,
    parent_id INTEGER REFERENCES nav_items(id) ON DELETE SET NULL,
    icon VARCHAR(100),
    "order" INTEGER NOT NULL DEFAULT 100,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS component_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    label VARCHAR(150) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    config_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS page_components (
    id SERIAL PRIMARY KEY,
    page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
    component_type_id INTEGER NOT NULL REFERENCES component_types(id),
    "order" INTEGER NOT NULL DEFAULT 0,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collections (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL UNIQUE,
    description TEXT,
    fields_schema JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collection_items (
    global_id SERIAL PRIMARY KEY,
    collection_id INTEGER NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    id INTEGER NOT NULL,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (collection_id, id)
);

CREATE OR REPLACE FUNCTION set_collection_item_local_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.id IS NULL THEN
        SELECT COALESCE(MAX(id), 0) + 1
        INTO NEW.id
        FROM collection_items
        WHERE collection_id = NEW.collection_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS collection_items_local_id_trigger ON collection_items;
CREATE TRIGGER collection_items_local_id_trigger
BEFORE INSERT ON collection_items
FOR EACH ROW
EXECUTE FUNCTION set_collection_item_local_id();

CREATE TABLE IF NOT EXISTS media_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL UNIQUE,
    original_name VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL DEFAULT 0,
    category_id INTEGER REFERENCES media_categories(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    site_name VARCHAR(255) NOT NULL DEFAULT 'Wine CMS',
    site_description TEXT NOT NULL DEFAULT 'Catalogo web para una empresa de venta de vinos.',
    favicon_url TEXT,
    logo_url TEXT,
    header_phone VARCHAR(80),
    header_email VARCHAR(255),
    primary_color VARCHAR(50) NOT NULL DEFAULT '#641b32',
    secondary_color VARCHAR(50) NOT NULL DEFAULT '#2b0d18',
    accent_color VARCHAR(50) NOT NULL DEFAULT '#c89b3c',
    background_color VARCHAR(50) NOT NULL DEFAULT '#ffffff',
    text_color VARCHAR(50) NOT NULL DEFAULT '#111827',
    heading_color VARCHAR(50) NOT NULL DEFAULT '#111827',
    link_color VARCHAR(50) NOT NULL DEFAULT '#641b32',
    font_family_heading VARCHAR(120) NOT NULL DEFAULT 'Inter',
    font_family_body VARCHAR(120) NOT NULL DEFAULT 'Inter',
    font_size_base VARCHAR(20) NOT NULL DEFAULT '16px',
    border_radius VARCHAR(20) NOT NULL DEFAULT '8px',
    footer_text TEXT,
    footer_address TEXT,
    footer_map_embed TEXT,
    footer_copyright TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT site_settings_singleton CHECK (id = 1)
);

INSERT INTO site_settings (
    id, site_name, site_description, header_phone, header_email,
    footer_text, footer_address, footer_map_embed, footer_copyright
)
VALUES (
    1,
    'Wine CMS',
    'Catalogo web para una empresa de venta de vinos.',
    '+34 000 000 000',
    'info@example.com',
    'Catalogo de vinos, bodegas y noticias.',
    'Calle Sor Francisca Armendariz, 6.\n30203 Cartagena, Murcia',
    'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d499.54512444733064!2d-0.9795139082307653!3d37.60520696626643!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzfCsDM2JzE4LjciTiAwwrA1OCc0NS4yIlc!5e1!3m2!1ses!2ses!4v1777738863105!5m2!1ses!2ses',
    'Todos los derechos reservados.'
)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS redirects (
    id SERIAL PRIMARY KEY,
    from_path VARCHAR(255) NOT NULL UNIQUE,
    to_path VARCHAR(255) NOT NULL,
    status_code INTEGER NOT NULL DEFAULT 301,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    user_email VARCHAR(255),
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id INTEGER,
    resource_label TEXT NOT NULL,
    changes JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO collections (name, slug, description, fields_schema, is_locked)
VALUES
(
    'Vinos',
    'vinos',
    'Catalogo principal de vinos.',
    '[
        {"name":"nombre","label":"Nombre","type":"text","required":true},
        {"name":"bodega","label":"Bodega","type":"text"},
        {"name":"denominacion","label":"Denominacion de origen","type":"text"},
        {"name":"tipo","label":"Tipo","type":"select","options":["Tinto","Blanco","Rosado","Espumoso","Generoso"]},
        {"name":"anada","label":"Añada","type":"number"},
        {"name":"uva","label":"Variedad de uva","type":"text"},
        {"name":"precio","label":"Precio","type":"number"},
        {"name":"stock","label":"Stock disponible","type":"number"},
        {"name":"imagen","label":"Imagen","type":"image"},
        {"name":"descripcion","label":"Descripcion","type":"textarea"},
        {"name":"maridaje","label":"Maridaje","type":"textarea"},
        {"name":"activo","label":"Publicado","type":"boolean"}
    ]'::jsonb,
    TRUE
),
(
    'Noticias',
    'noticias',
    'Noticias y novedades de la empresa.',
    '[
        {"name":"titulo","label":"Titulo","type":"text","required":true},
        {"name":"fecha","label":"Fecha","type":"date"},
        {"name":"imagen","label":"Imagen","type":"image"},
        {"name":"resumen","label":"Resumen","type":"textarea"},
        {"name":"contenido","label":"Contenido","type":"textarea"},
        {"name":"activo","label":"Publicado","type":"boolean"}
    ]'::jsonb,
    TRUE
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO pages (title, slug, status, "order", components, header_slides, seo_title, seo_description)
VALUES
(
    'Inicio',
    'home',
    'published',
    1,
    '[
        {"type":"hero","props":{"title":"Catalogo de vinos","subtitle":"Seleccion de bodegas, añadas y referencias destacadas.","buttonText":"Ver catalogo","buttonUrl":"/catalogo"}},
        {"type":"collection_links","props":{"collection":"vinos"}}
    ]'::jsonb,
    '[]'::jsonb,
    'Wine CMS',
    'Catalogo web para una empresa de venta de vinos.'
),
(
    'Catalogo',
    'catalogo',
    'published',
    2,
    '[{"type":"collection_links","props":{"collection":"vinos"}}]'::jsonb,
    '[]'::jsonb,
    'Catalogo de vinos',
    'Explora el catalogo de vinos.'
),
(
    'Contacto',
    'contacto',
    'published',
    3,
    '[{"type":"form","props":{"form":"contacto"}}]'::jsonb,
    '[]'::jsonb,
    'Contacto',
    'Contacta con la empresa.'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO component_types (name, label, description, config_schema)
VALUES
    ('hero', 'Hero', 'Bloque principal con titulo y llamada a la accion.', '{}'::jsonb),
    ('collection_links', 'Coleccion con enlaces', 'Grid de tarjetas de una coleccion dinamica.', '{}'::jsonb),
    ('form', 'Formulario', 'Formulario de contacto.', '{}'::jsonb)
ON CONFLICT (name) DO NOTHING;

INSERT INTO page_components (page_id, component_type_id, "order", config)
SELECT p.id, ct.id, v.component_order, v.config
FROM (
    VALUES
        ('home', 'hero', 0, '{"title":"Catalogo de vinos","subtitle":"Seleccion de bodegas, añadas y referencias destacadas.","buttonText":"Ver catalogo","buttonUrl":"/catalogo"}'::jsonb),
        ('home', 'collection_links', 1, '{"collection":"vinos"}'::jsonb),
        ('catalogo', 'collection_links', 0, '{"collection":"vinos"}'::jsonb),
        ('contacto', 'form', 0, '{"form":"contacto"}'::jsonb)
) AS v(page_slug, component_name, component_order, config)
JOIN pages p ON p.slug = v.page_slug
JOIN component_types ct ON ct.name = v.component_name
WHERE NOT EXISTS (
    SELECT 1
    FROM page_components pc
    WHERE pc.page_id = p.id
      AND pc.component_type_id = ct.id
      AND pc."order" = v.component_order
);

INSERT INTO nav_items (page_id, "order", icon)
SELECT id, "order", NULL
FROM pages
WHERE slug IN ('home', 'catalogo', 'contacto')
ON CONFLICT (page_id) DO NOTHING;
