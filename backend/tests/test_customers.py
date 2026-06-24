"""Tests for customer endpoints and business rules."""


def test_create_customer(client):
    resp = client.post(
        "/api/customers",
        json={"full_name": "John Smith", "email": "john@example.com", "phone": "123"},
    )
    assert resp.status_code == 201
    assert resp.json()["email"] == "john@example.com"


def test_unique_email_enforced(client, sample_customer):
    resp = client.post(
        "/api/customers",
        json={"full_name": "Other", "email": sample_customer["email"], "phone": "999"},
    )
    assert resp.status_code == 409


def test_invalid_email_rejected(client):
    resp = client.post(
        "/api/customers",
        json={"full_name": "Bad Email", "email": "not-an-email", "phone": "1"},
    )
    assert resp.status_code == 422


def test_list_customers(client, sample_customer):
    assert len(client.get("/api/customers").json()) == 1


def test_get_customer_not_found(client):
    assert client.get("/api/customers/12345").status_code == 404


def test_delete_customer(client, sample_customer):
    assert client.delete(f"/api/customers/{sample_customer['id']}").status_code == 204
    assert client.get(f"/api/customers/{sample_customer['id']}").status_code == 404
