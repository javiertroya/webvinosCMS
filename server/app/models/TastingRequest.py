from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class TastingRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(..., min_length=6, max_length=40)
    message: str = Field(..., min_length=5, max_length=2000)
    people_count: Optional[int] = Field(default=None, ge=1, le=99)
