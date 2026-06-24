"""Business logic for customers."""

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.customer import Customer
from app.repositories.customer_repository import CustomerRepository
from app.schemas.customer import CustomerCreate, CustomerUpdate


class CustomerService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = CustomerRepository(db)

    def list_customers(self) -> list[Customer]:
        return self.repo.list()

    def get_customer(self, customer_id: int) -> Customer:
        customer = self.repo.get(customer_id)
        if not customer:
            raise NotFoundError(f"Customer with id {customer_id} not found.")
        return customer

    def create_customer(self, payload: CustomerCreate) -> Customer:
        # Business rule: email must be unique.
        if self.repo.get_by_email(payload.email):
            raise ConflictError(
                f"A customer with email '{payload.email}' already exists."
            )

        customer = Customer(
            full_name=payload.full_name,
            email=str(payload.email),
            phone=payload.phone,
        )
        self.repo.add(customer)
        self.db.commit()
        self.db.refresh(customer)
        return customer

    def update_customer(self, customer_id: int, payload: CustomerUpdate) -> Customer:
        customer = self.get_customer(customer_id)
        data = payload.model_dump(exclude_unset=True)

        new_email = data.get("email")
        if new_email and str(new_email).lower() != customer.email.lower():
            existing = self.repo.get_by_email(str(new_email))
            if existing and existing.id != customer.id:
                raise ConflictError(
                    f"A customer with email '{new_email}' already exists."
                )

        for field, value in data.items():
            setattr(customer, field, str(value) if field == "email" else value)

        self.db.commit()
        self.db.refresh(customer)
        return customer

    def delete_customer(self, customer_id: int) -> None:
        customer = self.get_customer(customer_id)
        self.repo.delete(customer)
        self.db.commit()
