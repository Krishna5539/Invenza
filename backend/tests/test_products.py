"""Tests for product endpoints and business rules."""


def test_create_product(client):
    resp = client.post(
        "/api/products",
        json={"name": "Mouse", "sku": "SKU-M1", "price": 19.99, "stock_quantity": 50},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["sku"] == "SKU-M1"
    assert data["stock_quantity"] == 50
    assert "id" in data


def test_unique_sku_enforced(client, sample_product):
    resp = client.post(
        "/api/products",
        json={"name": "Dup", "sku": sample_product["sku"], "price": 1, "stock_quantity": 1},
    )
    assert resp.status_code == 409


def test_negative_stock_rejected(client):
    resp = client.post(
        "/api/products",
        json={"name": "Bad", "sku": "SKU-NEG", "price": 1, "stock_quantity": -5},
    )
    assert resp.status_code == 422


def test_list_and_search_products(client, sample_product):
    assert len(client.get("/api/products").json()) == 1
    found = client.get("/api/products", params={"search": "Widget"}).json()
    assert len(found) == 1
    assert client.get("/api/products", params={"search": "nope"}).json() == []


def test_get_product_not_found(client):
    assert client.get("/api/products/999").status_code == 404


def test_update_product(client, sample_product):
    resp = client.put(
        f"/api/products/{sample_product['id']}", json={"price": 12.50, "stock_quantity": 80}
    )
    assert resp.status_code == 200
    assert resp.json()["stock_quantity"] == 80


def test_delete_product(client, sample_product):
    assert client.delete(f"/api/products/{sample_product['id']}").status_code == 204
    assert client.get(f"/api/products/{sample_product['id']}").status_code == 404
