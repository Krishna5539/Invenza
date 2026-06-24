"""Order API endpoints."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.order import OrderCreate, OrderDetailResponse, OrderResponse
from app.services.order_service import OrderService

router = APIRouter(prefix="/orders", tags=["Orders"])


def get_service(db: Session = Depends(get_db)) -> OrderService:
    return OrderService(db)


def _to_detail(order) -> OrderDetailResponse:
    """Serialize an order with nested items including product names."""
    detail = OrderDetailResponse.model_validate(order)
    for response_item, model_item in zip(detail.items, order.items):
        response_item.product_name = (
            model_item.product.name if model_item.product else None
        )
    return detail


@router.post(
    "",
    response_model=OrderDetailResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new order (auto stock reduction + total calculation)",
)
def create_order(payload: OrderCreate, service: OrderService = Depends(get_service)):
    return _to_detail(service.create_order(payload))


@router.get("", response_model=list[OrderResponse], summary="List all orders")
def list_orders(service: OrderService = Depends(get_service)):
    return service.list_orders()


@router.get(
    "/{order_id}",
    response_model=OrderDetailResponse,
    summary="Get order details",
)
def get_order(order_id: int, service: OrderService = Depends(get_service)):
    return _to_detail(service.get_order(order_id))


@router.delete(
    "/{order_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Cancel/Delete an order (restores stock)",
)
def delete_order(order_id: int, service: OrderService = Depends(get_service)):
    service.delete_order(order_id)
