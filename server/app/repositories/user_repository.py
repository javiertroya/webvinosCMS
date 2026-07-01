from sqlalchemy import text
from app.db import engine
from app.models.User import UPCTRegisterRequest, ExternalRegisterRequest, UserUpdate

# ............................................................................
class UserRepository:

    # ..............................
    @staticmethod
    def _serialize(row) -> dict | None:
        if not row:
            return None
        data = dict(row)
        data.pop("password", None)
        return data

    # ..............................
    @staticmethod
    def _base_select() -> str:
        return """
            SELECT u.id, u.name, u.email, u.cif, u.is_approved, u.is_active,
                   u.address, u.phone, u.updated_at, r.name AS role, u.role_id
            FROM users u
            JOIN roles r ON r.id = u.role_id
        """

    # ..............................
    @staticmethod
    def create_upct(user: UPCTRegisterRequest, hashed_password: str, is_approved: bool = False) -> int:
        with engine.begin() as connection:
            result = connection.execute(
                text("""
                    INSERT INTO users (name, email, password, cif, is_approved, role_id)
                    VALUES (:name, :email, :password, :cif, :is_approved,
                            (SELECT id FROM roles WHERE name = 'upct'))
                    RETURNING id
                """),
                {
                    "name": user.name,
                    "email": str(user.email),
                    "password": hashed_password,
                    "cif": user.cif,
                    "is_approved": is_approved,
                },
            )
            return result.scalar()

    # ..............................
    @staticmethod
    def create_external(user: ExternalRegisterRequest, hashed_password: str, is_approved: bool = False) -> int:
        with engine.begin() as connection:
            result = connection.execute(
                text("""
                    INSERT INTO users (name, email, password, cif, is_approved, role_id, address, phone)
                    VALUES (:name, :email, :password, :cif, :is_approved,
                            (SELECT id FROM roles WHERE name = 'external'),
                            :address, :phone)
                    RETURNING id
                """),
                {
                    "name": user.name,
                    "email": str(user.email),
                    "password": hashed_password,
                    "cif": user.cif,
                    "is_approved": is_approved,
                    "address": user.address,
                    "phone": user.phone,
                },
            )
            return result.scalar()

    # ..............................
    @staticmethod
    def find_by_id(user_id: int) -> dict | None:
        with engine.connect() as connection:
            result = connection.execute(
                text(UserRepository._base_select() + "WHERE u.id = :id"),
                {"id": user_id},
            )
            return UserRepository._serialize(result.mappings().first())

    # ..............................
    @staticmethod
    def find_by_email(email: str) -> dict | None:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT u.*, r.name AS role
                    FROM users u JOIN roles r ON r.id = u.role_id
                    WHERE u.email = :email
                """),
                {"email": email},
            )
            return result.mappings().first()

    # ..............................
    @staticmethod
    def find_all_by_role(*role_names: str) -> list:
        placeholders = ", ".join(f":r{i}" for i in range(len(role_names)))
        params = {f"r{i}": name for i, name in enumerate(role_names)}
        with engine.connect() as connection:
            result = connection.execute(
                text(f"""
                    {UserRepository._base_select()}
                    WHERE r.name IN ({placeholders})
                    ORDER BY u.name
                """),
                params,
            )
            return [UserRepository._serialize(row) for row in result.mappings().all()]

    # ..............................
    @staticmethod
    def find_all() -> list:
        with engine.connect() as connection:
            result = connection.execute(
                text(UserRepository._base_select() + "ORDER BY u.name")
            )
            return [UserRepository._serialize(row) for row in result.mappings().all()]

    # ..............................
    @staticmethod
    def find_paginated(page: int, limit: int, filter: str, search: str) -> dict:
        offset = (page - 1) * limit

        filter_clause = {
            "upct":     "AND r.name IN ('admin', 'upct')",
            "external": "AND r.name = 'external'",
            "pending":  "AND u.is_approved = FALSE",
        }.get(filter, "")

        search_clause = (
            "AND (u.name ILIKE :search OR u.email ILIKE :search OR u.cif ILIKE :search)"
            if search else ""
        )

        params = {
            "limit": limit,
            "offset": offset,
            **({"search": f"%{search}%"} if search else {}),
        }

        base = UserRepository._base_select()

        with engine.connect() as connection:
            items_result = connection.execute(
                text(f"{base} WHERE 1=1 {filter_clause} {search_clause} ORDER BY u.name LIMIT :limit OFFSET :offset"),
                params,
            )
            items = [UserRepository._serialize(row) for row in items_result.mappings().all()]

            total_result = connection.execute(
                text(f"SELECT COUNT(*) FROM users u JOIN roles r ON r.id = u.role_id WHERE 1=1 {filter_clause} {search_clause}"),
                params,
            )
            total = total_result.scalar() or 0

            counts_result = connection.execute(
                text(f"""
                    SELECT
                        COUNT(*)                                                      AS all_count,
                        SUM(CASE WHEN r.name IN ('admin', 'upct') THEN 1 ELSE 0 END) AS upct_count,
                        SUM(CASE WHEN r.name = 'external'          THEN 1 ELSE 0 END) AS external_count,
                        SUM(CASE WHEN u.is_approved = FALSE         THEN 1 ELSE 0 END) AS pending_count
                    FROM users u JOIN roles r ON r.id = u.role_id
                    WHERE 1=1 {search_clause}
                """),
                params,
            )
            c = counts_result.mappings().first()

        return {
            "items": items,
            "total": total,
            "counts": {
                "all":      int(c["all_count"]     or 0),
                "upct":     int(c["upct_count"]    or 0),
                "external": int(c["external_count"] or 0),
                "pending":  int(c["pending_count"]  or 0),
            },
        }

    # ..............................
    @staticmethod
    def approve(user_id: int):
        with engine.begin() as connection:
            connection.execute(
                text("UPDATE users SET is_approved = TRUE WHERE id = :id"),
                {"id": user_id},
            )

    # ..............................
    @staticmethod
    def set_role(user_id: int, role_name: str):
        with engine.begin() as connection:
            connection.execute(
                text("""
                    UPDATE users
                    SET role_id = (SELECT id FROM roles WHERE name = :role_name)
                    WHERE id = :id
                """),
                {"role_name": role_name, "id": user_id},
            )

    # ..............................
    @staticmethod
    def update(user_id: int, user: UserUpdate, hashed_password: str | None = None) -> dict | None:
        fields = user.model_dump(exclude_unset=True)
        role_name = None

        if fields.pop("user_type", None) == "external":
            role_name = "external"
        elif "is_admin" in fields:
            role_name = "admin" if fields.pop("is_admin") else "upct"

        password = fields.pop("password", None)
        if hashed_password and password:
            fields["password"] = hashed_password

        if role_name == "external":
            fields.setdefault("address", None)
            fields.setdefault("phone", None)
        elif role_name in ("admin", "upct"):
            fields["address"] = None
            fields["phone"] = None

        allowed = {"name", "email", "password", "cif", "address", "phone", "is_active", "is_approved"}
        fields = {key: value for key, value in fields.items() if key in allowed}

        with engine.begin() as connection:
            set_parts = []
            params = {"id": user_id}

            for key, value in fields.items():
                set_parts.append(f"{key} = :{key}")
                params[key] = str(value) if key == "email" else value

            if role_name:
                set_parts.append("role_id = (SELECT id FROM roles WHERE name = :role_name)")
                params["role_name"] = role_name

            if not set_parts:
                return UserRepository.find_by_id(user_id)

            result = connection.execute(
                text(f"""
                    UPDATE users
                    SET {', '.join(set_parts)}
                    WHERE id = :id
                """),
                params,
            )

            if result.rowcount == 0:
                return None

        return UserRepository.find_by_id(user_id)

    # ..............................
    @staticmethod
    def delete(user_id: int):
        with engine.begin() as connection:
            connection.execute(
                text("DELETE FROM users WHERE id = :id"),
                {"id": user_id},
            )
