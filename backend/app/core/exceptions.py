"""Custom exception types and centralized exception handlers.

These provide consistent, meaningful JSON error responses across the API.
"""

from fastapi import FastAPI, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from starlette.exceptions import HTTPException as StarletteHTTPException


class AppException(Exception):
    """Base class for domain/business-rule exceptions."""

    status_code: int = status.HTTP_400_BAD_REQUEST
    default_detail: str = "An application error occurred."

    def __init__(self, detail: str | None = None):
        self.detail = detail or self.default_detail
        super().__init__(self.detail)


class NotFoundError(AppException):
    """Raised when a requested resource does not exist."""

    status_code = status.HTTP_404_NOT_FOUND
    default_detail = "Resource not found."


class ConflictError(AppException):
    """Raised on uniqueness violations (duplicate SKU/email, etc.)."""

    status_code = status.HTTP_409_CONFLICT
    default_detail = "Resource conflict."


class BusinessRuleError(AppException):
    """Raised when a business rule is violated (e.g. insufficient stock)."""

    status_code = status.HTTP_422_UNPROCESSABLE_ENTITY
    default_detail = "Business rule violation."


def _error_payload(detail, *, code: str) -> dict:
    return {"success": False, "error": {"code": code, "detail": detail}}


def register_exception_handlers(app: FastAPI) -> None:
    """Attach all custom exception handlers to the FastAPI app."""

    @app.exception_handler(AppException)
    async def _handle_app_exception(_: Request, exc: AppException):
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_payload(exc.detail, code=exc.__class__.__name__),
        )

    @app.exception_handler(RequestValidationError)
    async def _handle_validation_error(_: Request, exc: RequestValidationError):
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content=_error_payload(
                jsonable_encoder(exc.errors()), code="ValidationError"
            ),
        )

    @app.exception_handler(IntegrityError)
    async def _handle_integrity_error(_: Request, exc: IntegrityError):
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content=_error_payload(
                "Database integrity constraint violated.", code="IntegrityError"
            ),
        )

    @app.exception_handler(StarletteHTTPException)
    async def _handle_http_exception(_: Request, exc: StarletteHTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_payload(exc.detail, code="HTTPException"),
        )
