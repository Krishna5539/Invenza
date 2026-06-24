"""Data-access layer for orders (repository pattern)."""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.order import Order


class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(self) -> list[Order]:
        return list(self.db.scalars(select(Order).order_by(Order.id.desc())).all())

    def get(self, order_id: int) -> Order | None:
        return self.db.get(Order, order_id)

    def get_with_details(self, order_id: int) -> Order | None:
        stmt = (
            select(Order)
            .where(Order.id == order_id)
            .options(
                joinedload(Order.customer),
                joinedload(Order.items),
            )
        )
        return self.db.scalars(stmt).unique().one_or_none()

    def count(self) -> int:
        return self.db.scalar(select(func.count(Order.id))) or 0

    def add(self, order: Order) -> Order:
        self.db.add(order)
        self.db.flush()
        return order

    def delete(self, order: Order) -> None:
        self.db.delete(order)
