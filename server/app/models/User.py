from math import ceil
from typing import Any, List, Optional
from pydantic import BaseModel, EmailStr
from fastapi_pagination import Params

class User(BaseModel):
    name: str
    email: EmailStr
    password: str
    cif: str

class UPCTRegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    cif: str

class ExternalRegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    cif: str
    address: str
    phone: str

class UserCounts(BaseModel):
    all: int
    upct: int
    external: int
    pending: int


class UserPage(BaseModel):
    items: List[Any]
    total: int
    page: int
    size: int
    pages: int
    counts: UserCounts

    @classmethod
    def from_result(cls, result: dict, params: Params) -> "UserPage":
        total = result["total"]
        return cls(
            items=result["items"],
            total=total,
            page=params.page,
            size=params.size,
            pages=ceil(total / params.size) if total else 1,
            counts=UserCounts(**result["counts"]),
        )


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    cif: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None
    is_approved: Optional[bool] = None
    user_type: Optional[str] = None
    is_admin: Optional[bool] = None
