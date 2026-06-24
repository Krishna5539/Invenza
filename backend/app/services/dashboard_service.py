"""Business logic for the dashboard summary."""

from sqlalchemy.orm import Session

from app.core.config import settings
from app.repositories.customer_repository import CustomerRepository
from app.repositories.order_repository import OrderRepository
from app.repositories.product_repository import ProductRepository
from app.schemas.dashboard import DashboardSummary


class DashboardService:
    def __init__(self, db: Session):
        self.products = ProductRepository(db)
        self.customers = CustomerRepository(db)
        self.orders = OrderRepository(db)

    def get_summary(self) -> DashboardSummary:
        threshold = settings.LOW_STOCK_THRESHOLD
        low_stock = self.products.low_stock(threshold)
        return DashboardSummary(
            total_products=self.products.count(),
            total_customers=self.customers.count(),
            total_orders=self.orders.count(),
            low_stock_count=len(low_stock),
            low_stock_threshold=threshold,
            low_stock_products=low_stock,
        )
