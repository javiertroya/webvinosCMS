# Wine Catalog CMS Template

Plantilla basada en el CMS del proyecto original, limpia de reservas e inscripciones, preparada para arrancar una web catalogo de vinos.

## Incluye

- Frontend React + Vite con layout publico y panel `/admin`.
- Backend FastAPI con usuarios, autenticacion, paginas CMS, componentes, colecciones, multimedia, SEO, estilos, redirects, auditoria y analitica.
- SQL inicial para PostgreSQL con una coleccion `vinos`, una coleccion `noticias` y paginas base: inicio, catalogo y contacto.
- Sin tablas ni rutas de reservas.

## Arranque rapido
.tools/Postgres.app/Contents/Versions/17/bin/pg_ctl -D server/.pgdata -l server/.pgdata/postgres.log -o "-p 5432" start
--------
cd server
.venv/bin/uvicorn app.main:app --reload --port 8000
----------
PATH="$PWD/.tools/node/bin:$PATH" .tools/node/bin/npm run dev -- --host 127.0.0.1
1. Instalar dependencias frontend:

```bash
npm install
npm run dev
```

2. Crear entorno backend:

```bash
cd server
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

3. Crear la base de datos PostgreSQL y cargar el esquema:

```bash
createdb wine_catalog_cms
psql -d wine_catalog_cms -f server/db/init_wine_catalog.sql
```

4. Configurar `server/.env` con `DB_NAME`, `DB_USER`, `DB_PASSWORD` y `JWT_SECRET_KEY`.

5. Levantar API:

```bash
cd server
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

## Primer administrador

Registra un usuario desde la web o crea uno manualmente en la tabla `users` con `role_id` del rol `admin`, `is_active = true` e `is_approved = true`.

## Configurar correo para formularios

El formulario de catas envia las solicitudes a `vinosydelicatessencartagena@gmail.com`. Para enviarlas desde una cuenta de Gmail, configura en `server/.env`:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=tu-cuenta-gmail@gmail.com
SMTP_PASSWORD=tu-password-de-aplicacion-de-gmail
SMTP_USE_TLS=true
MAIL_FROM=tu-cuenta-gmail@gmail.com
TASTING_REQUEST_EMAIL=vinosydelicatessencartagena@gmail.com
```

En Gmail debes usar una contraseña de aplicacion, no la contraseña normal de la cuenta.

## Catalogo de vinos

La coleccion `vinos` ya viene con estos campos:

- `nombre`
- `bodega`
- `denominacion`
- `tipo`
- `anada`
- `uva`
- `precio`
- `stock`
- `imagen`
- `descripcion`
- `maridaje`
- `activo`

Puedes modificar el esquema desde `/admin/collections`.
