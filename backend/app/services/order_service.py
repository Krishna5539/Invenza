"""Business logic for orders.

Implements the core domain rules:
* Validates customer and products exist.
* Prevents ordering when inventory is insufficient.
* Automatically reduces product stock on order creation.
* Automatically computes the order total on the backend.
* Restores stock when an order is deleted/cancelled.
"""

from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.exceptions import BusinessRuleError, NotFoundError
from app.models.order import Order
from app.models.order_item import OrderItem
from app.repositories.customer_repository import CustomerRepository
from app.repositories.order_repository import OrderRepository
from app.repositories.product_repository import ProductRepository
from app.schemas.order import OrderCreate


class OrderService:
    def __init__(self, db: Session):
        self.db = db
        self.orders = OrderRepository(db)
        self.products = ProductRepository(db)
        self.customers = CustomerRepository(db)

    def list_orders(self) -> list[Order]:
        return self.orders.list()

    def get_order(self, order_id: int) -> Order:
        order = self.orders.get_with_details(order_id)
        if not order:
            raise NotFoundError(f"Order with id {order_id} not found.")
        return order

    def create_order(self, payload: OrderCreate) -> Order:
        # Validate the customer exists.
        customer = self.customers.get(payload.customer_id)
        if not customer:
            raise NotFoundError(f"Customer with id {payload.customer_id} not found.")

        # Merge duplicate product lines so stock checks are accurate.
        requested: dict[int, int] = {}
        for item in payload.items:
            requested[item.product_id] = requested.get(item.product_id, 0) + item.quantity

        order = Order(customer_id=customer.id, total_amount=Decimal("0"))
        total = Decimal("0")

        for product_id, quantity in requested.items():
            product = self.products.get(product_id)
            if not product:
                raise NotFoundError(f"Product with id {product_id} not found.")

            # Business rule: cannot order more than available stock.
            if product.stock_quantity < quantity:
                raise BusinessRuleError(
                    f"Insufficient stock for product '{product.name}' "
                    f"(SKU {product.sku}). Available: {product.stock_quantity}, "
                    f"requested: {quantity}."
                )

            price = Decimal(str(product.price))
            line_total = price * quantity
            total += line_total

            # Business rule: automatically reduce available stock.
            product.stock_quantity -= quantity

            order.items.append(
                OrderItem(
                    product_id=product.id,
                    quantity=quantity,
                    price_at_purchase=price,
                )
            )

        # Business rule: backend computes the total automatically.
        order.total_amount = total
        self.orders.add(order)
        self.db.commit()

        return self.get_order(order.id)

    def delete_order(self, order_id: int) -> None:
        order = self.orders.get_with_details(order_id)
        if not order:
            raise NotFoundError(f"Order with id {order_id} not found.")

        # Restore stock for each line item on cancellation.
        for item in order.items:
            product = self.products.get(item.product_id)
            if product:
                product.stock_quantity += item.quantity

        self.orders.delete(order)
        self.db.commit()
