# System Design & Architecture

## 1. High-Level Architecture

```mermaid
flowchart TD
    U[User Browser] -->|HTTPS| FE
    subgraph Docker["Docker Compose Network: invenza-net"]
        FE[Frontend Container<br/>React + Vite + Nginx :80]
        BE[Backend Container<br/>FastAPI + Uvicorn :8000]
        DB[(PostgreSQL Container :5432<br/>named volume: pgdata)]
    end
    FE -->|REST / Axios — VITE_API_URL| BE
    BE -->|SQLAlchemy + Alembic| DB
```

### Request lifecycle
1. The browser loads the React SPA served by Nginx.
2. React (Axios) calls the FastAPI backend at `VITE_API_URL/api/...`.
3. FastAPI routes → services (business logic) → repositories (data access) → PostgreSQL.
4. Responses flow back as JSON; errors are normalized by centralized exception handlers.

## 2. Layered Backend (Clean Architecture)

```
routes (HTTP)  →  services (business rules)  →  repositories (data access)  →  models (ORM)
        ↑                                                                          ↓
     schemas (Pydantic validation / serialization)                         PostgreSQL
```

* **routes** — thin controllers, dependency injection, HTTP status codes.
* **services** — all business rules (uniqueness, stock checks, totals).
* **repositories** — encapsulated SQLAlchemy queries (repository pattern).
* **schemas** — Pydantic Create/Update/Response models per entity.
* **core** — configuration (env vars) and custom exception handling.

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : "referenced in"

    PRODUCTS {
        int id PK
        string name
        string sku UK
        numeric price
        int stock_quantity
        datetime created_at
        datetime updated_at
    }
    CUSTOMERS {
        int id PK
        string full_name
        string email UK
        string phone
        datetime created_at
    }
    ORDERS {
        int id PK
        int customer_id FK
        numeric total_amount
        datetime created_at
    }
    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        numeric price_at_purchase
    }
```

### Relationships
* A **Customer** has many **Orders** (1‑to‑many, cascade delete).
* An **Order** has many **OrderItems** (1‑to‑many, cascade delete).
* A **Product** is referenced by many **OrderItems** (delete restricted while referenced).

## 4. Business Rules (enforced in the service layer)
| Rule | Location |
| --- | --- |
| Unique product SKU | `services/product_service.py` + DB unique index |
| Unique customer email | `services/customer_service.py` + DB unique index |
| Non-negative stock | Pydantic `ge=0` + DB `CHECK` constraint |
| Insufficient stock blocks orders | `services/order_service.py` |
| Auto stock reduction on order | `services/order_service.py` |
| Auto total calculation | `services/order_service.py` |
| Stock restored on order delete | `services/order_service.py` |
