"""Pydantic schemas for the Customer entity."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class CustomerBase(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=255, examples=["Jane Doe"])
    email: EmailStr = Field(..., examples=["jane.doe@example.com"])
    phone: str | None = Field(None, max_length=40, examples=["+1-202-555-0173"])


class CustomerCreate(CustomerBase):
    """Payload for creating a customer."""


class CustomerUpdate(BaseModel):
    """Payload for updating a customer."""

    full_name: str | None = Field(None, min_length=1, max_length=255)
    email: EmailStr | None = None
    phone: str | None = Field(None, max_length=40)


class CustomerResponse(CustomerBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
