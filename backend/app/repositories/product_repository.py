"""Data-access layer for products (repository pattern)."""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.product import Product


class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(self, search: str | None = None) -> list[Product]:
        stmt = select(Product).order_by(Product.id.desc())
        if search:
            pattern = f"%{search.lower()}%"
            stmt = stmt.where(
                func.lower(Product.name).like(pattern)
                | func.lower(Product.sku).like(pattern)
            )
        return list(self.db.scalars(stmt).all())

    def get(self, product_id: int) -> Product | None:
        return self.db.get(Product, product_id)

    def get_by_sku(self, sku: str) -> Product | None:
        return self.db.scalar(select(Product).where(Product.sku == sku))

    def count(self) -> int:
        return self.db.scalar(select(func.count(Product.id))) or 0

    def low_stock(self, threshold: int) -> list[Product]:
        stmt = (
            select(Product)
            .where(Product.stock_quantity <= threshold)
            .order_by(Product.stock_quantity.asc())
        )
        return list(self.db.scalars(stmt).all())

    def add(self, product: Product) -> Product:
        self.db.add(product)
        self.db.flush()
        return product

    def delete(self, product: Product) -> None:
        self.db.delete(product)
