"""Tests for order endpoints and core business logic."""


def test_create_order_reduces_stock_and_computes_total(
    client, sample_product, sample_customer
):
    resp = client.post(
        "/api/orders",
        json={
            "customer_id": sample_customer["id"],
            "items": [{"product_id": sample_product["id"], "quantity": 3}],
        },
    )
    assert resp.status_code == 201
    order = resp.json()
    # total = 9.99 * 3 = 29.97 (computed by the backend)
    assert float(order["total_amount"]) == 29.97
    assert len(order["items"]) == 1

    # Stock reduced from 100 -> 97
    product = client.get(f"/api/products/{sample_product['id']}").json()
    assert product["stock_quantity"] == 97


def test_insufficient_stock_blocks_order(client, sample_product, sample_customer):
    resp = client.post(
        "/api/orders",
        json={
            "customer_id": sample_customer["id"],
            "items": [{"product_id": sample_product["id"], "quantity": 9999}],
        },
    )
    assert resp.status_code == 422
    # Stock unchanged
    product = client.get(f"/api/products/{sample_product['id']}").json()
    assert product["stock_quantity"] == 100


def test_order_with_unknown_customer(client, sample_product):
    resp = client.post(
        "/api/orders",
        json={
            "customer_id": 99999,
            "items": [{"product_id": sample_product["id"], "quantity": 1}],
        },
    )
    assert resp.status_code == 404


def test_order_with_unknown_product(client, sample_customer):
    resp = client.post(
        "/api/orders",
        json={"customer_id": sample_customer["id"], "items": [{"product_id": 8888, "quantity": 1}]},
    )
    assert resp.status_code == 404


def test_delete_order_restores_stock(client, sample_product, sample_customer):
    created = client.post(
        "/api/orders",
        json={
            "customer_id": sample_customer["id"],
            "items": [{"product_id": sample_product["id"], "quantity": 10}],
        },
    ).json()
    assert client.get(f"/api/products/{sample_product['id']}").json()["stock_quantity"] == 90

    assert client.delete(f"/api/orders/{created['id']}").status_code == 204
    # Stock restored to 100
    assert client.get(f"/api/products/{sample_product['id']}").json()["stock_quantity"] == 100


def test_dashboard_summary(client, sample_product, sample_customer):
    summary = client.get("/api/dashboard").json()
    assert summary["total_products"] == 1
    assert summary["total_customers"] == 1
    assert summary["total_orders"] == 0
    assert "low_stock_products" in summary
