"""Business logic for products."""

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.product import Product
from app.repositories.product_repository import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate


class ProductService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ProductRepository(db)

    def list_products(self, search: str | None = None) -> list[Product]:
        return self.repo.list(search)

    def get_product(self, product_id: int) -> Product:
        product = self.repo.get(product_id)
        if not product:
            raise NotFoundError(f"Product with id {product_id} not found.")
        return product

    def create_product(self, payload: ProductCreate) -> Product:
        # Business rule: SKU must be unique.
        if self.repo.get_by_sku(payload.sku):
            raise ConflictError(f"A product with SKU '{payload.sku}' already exists.")

        product = Product(
            name=payload.name,
            sku=payload.sku,
            price=payload.price,
            stock_quantity=payload.stock_quantity,
        )
        self.repo.add(product)
        self.db.commit()
        self.db.refresh(product)
        return product

    def update_product(self, product_id: int, payload: ProductUpdate) -> Product:
        product = self.get_product(product_id)
        data = payload.model_dump(exclude_unset=True)

        # Business rule: SKU uniqueness on change.
        new_sku = data.get("sku")
        if new_sku and new_sku != product.sku:
            existing = self.repo.get_by_sku(new_sku)
            if existing and existing.id != product.id:
                raise ConflictError(f"A product with SKU '{new_sku}' already exists.")

        for field, value in data.items():
            setattr(product, field, value)

        self.db.commit()
        self.db.refresh(product)
        return product

    def delete_product(self, product_id: int) -> None:
        product = self.get_product(product_id)
        self.repo.delete(product)
        self.db.commit()
