from app.models.User import UPCTRegisterRequest, ExternalRegisterRequest, UserUpdate
from app.repositories.user_repository import UserRepository
from app.services.notification_service import NotificationService
from app.utils.password_utils import hash_password, verify_password

# ............................................................................
class UserService:

    # ..............................
    @staticmethod
    def _serialize(user: dict) -> dict:
        data = dict(user)
        data.pop("password", None)
        return data

    # ..............................
    @staticmethod
    def register_upct(user: UPCTRegisterRequest, is_approved: bool = False):
        hashed = hash_password(user.password)
        UserRepository.create_upct(user, hashed, is_approved=is_approved)
        if not is_approved:
            NotificationService.notify_pending_registration("upct", user)
        return {"message": "Usuario UPCT registrado correctamente"}

    # ..............................
    @staticmethod
    def register_external(user: ExternalRegisterRequest, is_approved: bool = False):
        hashed = hash_password(user.password)
        UserRepository.create_external(user, hashed, is_approved=is_approved)
        if not is_approved:
            NotificationService.notify_pending_registration("external", user)
        return {"message": "Usuario externo registrado correctamente"}

    # ..............................
    @staticmethod
    def login(email: str, password: str):
        user = UserRepository.find_by_email(email)
        if not user or not verify_password(password, user["password"]):
            return None
        if not user.get("is_approved"):
            return "pending"
        return UserService._serialize(dict(user))

    # ..............................
    @staticmethod
    def get_authenticated_user(user_id: int) -> dict | None:
        user = UserRepository.find_by_id(user_id)
        if not user:
            return None
        return UserService._serialize(user)

    # ..............................
    @staticmethod
    def get_all_upct() -> list:
        return UserRepository.find_all_by_role("admin", "upct")

    # ..............................
    @staticmethod
    def get_all_external() -> list:
        return UserRepository.find_all_by_role("external")

    # ..............................
    @staticmethod
    def get_all() -> list:
        return UserRepository.find_all()

    # ..............................
    @staticmethod
    def get_paginated(page: int, limit: int, filter: str, search: str) -> dict:
        return UserRepository.find_paginated(page, limit, filter, search)

    # ..............................
    @staticmethod
    def approve_user(user_id: int):
        UserRepository.approve(user_id)
        return {"message": "Usuario aprobado correctamente"}

    # ..............................
    @staticmethod
    def toggle_admin(user_id: int) -> dict:
        user = UserRepository.find_by_id(user_id)
        if not user:
            raise LookupError("Usuario no encontrado")
        if user["role"] not in ("admin", "upct"):
            raise ValueError("Solo los usuarios UPCT pueden ser administradores")
        new_role = "upct" if user["role"] == "admin" else "admin"
        UserRepository.set_role(user_id, new_role)
        return {"role": new_role}

    # ..............................
    @staticmethod
    def update_user(user_id: int, user_update: UserUpdate):
        current = UserRepository.find_by_id(user_id)
        if not current:
            return None

        if user_update.user_type and user_update.user_type not in ("upct", "external"):
            raise ValueError("Tipo de usuario no válido")

        hashed = hash_password(user_update.password) if user_update.password else None
        return UserRepository.update(user_id, user_update, hashed_password=hashed)

    # ..............................
    @staticmethod
    def delete_user(user_id: int):
        user = UserRepository.find_by_id(user_id)
        if not user:
            return None
        UserRepository.delete(user_id)
        return {"message": "Usuario eliminado correctamente"}
