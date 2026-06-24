"""Customer API endpoints."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.customer import CustomerCreate, CustomerResponse, CustomerUpdate
from app.services.customer_service import CustomerService

router = APIRouter(prefix="/customers", tags=["Customers"])


def get_service(db: Session = Depends(get_db)) -> CustomerService:
    return CustomerService(db)


@router.post(
    "",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new customer",
)
def create_customer(
    payload: CustomerCreate, service: CustomerService = Depends(get_service)
):
    return service.create_customer(payload)


@router.get("", response_model=list[CustomerResponse], summary="List all customers")
def list_customers(service: CustomerService = Depends(get_service)):
    return service.list_customers()


@router.get("/{customer_id}", response_model=CustomerResponse, summary="Get a customer")
def get_customer(customer_id: int, service: CustomerService = Depends(get_service)):
    return service.get_customer(customer_id)


@router.put(
    "/{customer_id}", response_model=CustomerResponse, summary="Update a customer"
)
def update_customer(
    customer_id: int,
    payload: CustomerUpdate,
    service: CustomerService = Depends(get_service),
):
    return service.update_customer(customer_id, payload)


@router.delete(
    "/{customer_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a customer",
)
def delete_customer(customer_id: int, service: CustomerService = Depends(get_service)):
    service.delete_customer(customer_id)
