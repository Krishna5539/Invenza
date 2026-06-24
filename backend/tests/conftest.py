"""Pytest fixtures.

Uses an in-memory SQLite database so the test-suite runs without an external
PostgreSQL instance, while exercising the same ORM models and business logic.
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.session import Base, get_db
from app.main import app

TEST_DATABASE_URL = "sqlite+pysqlite:///:memory:"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(
    bind=engine, autoflush=False, autocommit=False, expire_on_commit=False
)


@pytest.fixture(autouse=True)
def _setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def sample_product(client):
    resp = client.post(
        "/api/products",
        json={"name": "Widget", "sku": "SKU-001", "price": 9.99, "stock_quantity": 100},
    )
    assert resp.status_code == 201
    return resp.json()


@pytest.fixture
def sample_customer(client):
    resp = client.post(
        "/api/customers",
        json={
            "full_name": "Jane Doe",
            "email": "jane@example.com",
            "phone": "+1-555-0100",
        },
    )
    assert resp.status_code == 201
    return resp.json()
