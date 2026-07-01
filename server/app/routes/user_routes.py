from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi_pagination import Params

from app.models.Auth import AuthResponse, AuthUser, LoginRequest, RefreshRequest, RefreshResponse
from app.models.User import UPCTRegisterRequest, ExternalRegisterRequest, UserPage, UserUpdate
from app.repositories.user_repository import UserRepository
from app.services.audit_log_service import AuditLogService
from app.services.user_service import UserService
from app.utils.auth_utils import (
    TokenError,
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user,
    require_admin,
)

# ............................................................................
router = APIRouter()


# ── Auth ────────────────────────────────────────────────────────────────────

@router.post("/api/auth/register/upct")
def register_upct_user(user: UPCTRegisterRequest):
    try:
        return UserService.register_upct(user)
    except Exception:
        raise HTTPException(status_code=400, detail="No se pudo registrar el usuario UPCT. Comprueba que el email y CIF no estén ya registrados.")


@router.post("/api/auth/register/external")
def register_external_user(user: ExternalRegisterRequest):
    try:
        return UserService.register_external(user)
    except Exception:
        raise HTTPException(status_code=400, detail="No se pudo registrar el usuario externo. Comprueba que el email y CIF no estén ya registrados.")


@router.post("/api/auth/login", response_model=AuthResponse)
def login(credentials: LoginRequest):
    result = UserService.login(str(credentials.email), credentials.password)
    if result is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales incorrectas")
    if result == "pending":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tu cuenta está pendiente de aprobación por un administrador.")
    return {
        "access_token": create_access_token(result),
        "refresh_token": create_refresh_token(result),
        "user": result,
    }


@router.post("/api/auth/refresh", response_model=RefreshResponse)
def refresh_token(payload: RefreshRequest):
    try:
        token_payload = decode_token(payload.refresh_token, expected_type="refresh")
    except TokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token inválido o expirado")

    user_id = token_payload.get("user_id") or token_payload.get("sub")
    user = UserService.get_authenticated_user(int(user_id))
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Usuario no encontrado")
    return {"access_token": create_access_token(user)}


@router.get("/api/auth/me", response_model=AuthUser)
def me(current_user: dict = Depends(get_current_user)):
    return current_user


# ── Admin — gestión de usuarios ─────────────────────────────────────────────

@router.get("/api/admin/users", response_model=UserPage)
def list_users(
    params: Params = Depends(),
    filter: str = Query("all", pattern="^(all|upct|external|pending)$"),
    search: str = Query(""),
    _current_user: dict = Depends(require_admin),
):
    result = UserService.get_paginated(params.page, params.size, filter, search)
    return UserPage.from_result(result, params)


@router.post("/api/admin/users/upct")
def admin_create_upct_user(user: UPCTRegisterRequest, current_user: dict = Depends(require_admin)):
    try:
        result = UserService.register_upct(user, is_approved=True)
    except Exception:
        raise HTTPException(status_code=400, detail="No se pudo crear el usuario UPCT. Comprueba que el email y CIF no estén ya registrados.")

    AuditLogService.log(
        user=current_user,
        action="create",
        resource_type="user",
        resource_id=None,
        resource_label=str(user.email),
    )
    return result


@router.post("/api/admin/users/external")
def admin_create_external_user(user: ExternalRegisterRequest, current_user: dict = Depends(require_admin)):
    try:
        result = UserService.register_external(user, is_approved=True)
    except Exception:
        raise HTTPException(status_code=400, detail="No se pudo crear el usuario externo. Comprueba que el email y CIF no estén ya registrados.")

    AuditLogService.log(
        user=current_user,
        action="create",
        resource_type="user",
        resource_id=None,
        resource_label=str(user.email),
    )
    return result


@router.put("/api/admin/users/{user_id}/toggle-admin")
def toggle_admin(user_id: int, current_user: dict = Depends(require_admin)):
    target = UserRepository.find_by_id(user_id)
    try:
        result = UserService.toggle_admin(user_id)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    AuditLogService.log(
        user=current_user,
        action="update",
        resource_type="user",
        resource_id=user_id,
        resource_label=target["email"] if target else f"Usuario #{user_id}",
        changes={"role": {"before": target["role"] if target else None, "after": result.get("role")}},
    )
    return result


@router.put("/api/admin/users/{user_id}/approve")
def approve_user(user_id: int, current_user: dict = Depends(require_admin)):
    target = UserRepository.find_by_id(user_id)
    if not target:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    result = UserService.approve_user(user_id)

    AuditLogService.log(
        user=current_user,
        action="update",
        resource_type="user",
        resource_id=user_id,
        resource_label=target["email"],
        changes={"is_approved": {"before": False, "after": True}},
    )
    return result


@router.put("/api/admin/users/{user_id}")
def update_user(user_id: int, user: UserUpdate, _current_user: dict = Depends(require_admin)):
    try:
        updated = UserService.update_user(user_id, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(status_code=400, detail="No se pudo actualizar el usuario. Comprueba que el email y CIF no estén ya registrados.")

    if not updated:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return updated


@router.delete("/api/admin/users/{user_id}")
def delete_user(user_id: int, current_user: dict = Depends(require_admin)):
    target = UserRepository.find_by_id(user_id)
    result = UserService.delete_user(user_id)
    if not result:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    AuditLogService.log(
        user=current_user,
        action="delete",
        resource_type="user",
        resource_id=user_id,
        resource_label=target["email"] if target else f"Usuario #{user_id}",
    )
    return result
