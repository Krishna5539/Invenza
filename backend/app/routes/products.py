"""Product API endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.product import ProductCreate, ProductResponse, ProductUpdate
from app.services.product_service import ProductService

router = APIRouter(prefix="/products", tags=["Products"])


def get_service(db: Session = Depends(get_db)) -> ProductService:
    return ProductService(db)


@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new product",
)
def create_product(
    payload: ProductCreate, service: ProductService = Depends(get_service)
):
    return service.create_product(payload)


@router.get("", response_model=list[ProductResponse], summary="List all products")
def list_products(
    search: str | None = Query(None, description="Search by name or SKU"),
    service: ProductService = Depends(get_service),
):
    return service.list_products(search)


@router.get("/{product_id}", response_model=ProductResponse, summary="Get a product")
def get_product(product_id: int, service: ProductService = Depends(get_service)):
    return service.get_product(product_id)


@router.put("/{product_id}", response_model=ProductResponse, summary="Update a product")
def update_product(
    product_id: int,
    payload: ProductUpdate,
    service: ProductService = Depends(get_service),
):
    return service.update_product(product_id, payload)


@router.delete(
    "/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a product",
)
def delete_product(product_id: int, service: ProductService = Depends(get_service)):
    service.delete_product(product_id)
