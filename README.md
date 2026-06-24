# 🗃️ Invenza

**Invenza** is a production-ready, fully containerized **Inventory & Order Management System** for managing **products, customers, orders, and inventory tracking**. It is built with a **FastAPI** backend, a **React** frontend, and a **PostgreSQL** database, all orchestrated with **Docker Compose**.

---

## 📋 Table of Contents
- [Project Overview](#-project-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Quick Start (Docker)](#-quick-start-docker)
- [Local Development](#-local-development)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Git and Docker Hub Commands](#-git-and-docker-hub-commands)
- [Screenshots](#-screenshots)
- [Requirement Traceability Matrix](#-requirement-traceability-matrix)

---

## 🎯 Project Overview
Invenza lets businesses manage their catalog, customers, and orders through a clean,
responsive dashboard. The backend enforces all critical business rules (unique
SKUs and emails, inventory validation, automatic stock reduction, and order-total
calculation) so the system stays consistent regardless of the client. The frontend
ships a modern dark theme with an optional light theme and persisted user settings.

## ✨ Features

### Core domain
- **Products**: create, list, search, update, and delete; unique SKU; non-negative stock.
- **Customers**: create, list, and delete; unique email; validated phone and email.
- **Orders**: create with multiple line items, view the list and full details, delete (which restores stock).
- **Business logic**: inventory checks, automatic stock reduction on order creation, automatic order totals, and stock restoration on order deletion.
- **Dashboard**: totals for products, customers, and orders, plus a low-stock report.

### Frontend experience
- **Dark and light themes**: dark is the default; a toggle in the top navbar switches instantly. The choice is saved to the browser and restored on the next visit.
- **Working settings panel**: the gear icon opens settings that actually take effect and persist:
  - theme (dark or light),
  - low-stock threshold (drives the "low" and "out" flags, the stock-alert filter, and the active/inactive counts on the Products page),
  - default product view (list or grid).
- **Redesigned product catalog**: a filter sidebar (status, sort, stock alert, price range, reset) with live counts, plus list and grid views, name-matched product icons, and a per-row actions menu (edit and delete).
- **Responsive UI**: a top navbar with a mobile menu, Tailwind CSS styling, and loading, error, empty, and success states.
- **Brand shortcut**: clicking the Invenza logo returns to the dashboard.

### Platform
- **Robust API**: Pydantic validation, centralized error handling, and correct HTTP status codes.
- **Fully containerized**: Docker, Docker Compose, and a named PostgreSQL volume.
- **Migrations**: Alembic schema versioning.
- **Tested**: a pytest suite covering products, customers, orders, and business rules.

## 🧰 Tech Stack
| Layer | Technology |
| :-- | :-- |
| Frontend | React 18, Vite, React Router, React Hook Form, Axios, Tailwind CSS, Context API (settings and toasts), localStorage |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.0, Pydantic v2, Alembic, Uvicorn |
| Database | PostgreSQL 16 |
| DevOps | Docker, Docker Compose, Nginx (frontend serving) |
| Deployment | Render (backend), Vercel (frontend), Docker Hub |

## 🏛 Architecture
```mermaid
flowchart TD
    U[User Browser] -->|HTTPS| FE
    subgraph Docker["Docker Compose Network: invenza-net"]
        FE[Frontend: React + Nginx :80]
        BE[Backend: FastAPI :8000]
        DB[(PostgreSQL :5432, volume pgdata)]
    end
    FE -->|Axios REST| BE
    BE -->|SQLAlchemy + Alembic| DB
```
Full design and ER diagram: [`docs/architecture.md`](docs/architecture.md).

## 📁 Project Structure
```
inventory-management-system/
├── backend/
│   ├── app/
│   │   ├── core/           # config (env vars), exception handlers
│   │   ├── database/       # engine, session, get_db dependency
│   │   ├── models/         # SQLAlchemy models (Product, Customer, Order, OrderItem)
│   │   ├── schemas/        # Pydantic Create/Update/Response schemas
│   │   ├── repositories/   # data-access layer (repository pattern)
│   │   ├── services/       # business logic
│   │   ├── routes/         # API endpoints
│   │   └── main.py         # FastAPI app, CORS, Swagger
│   ├── alembic/            # migrations
│   ├── tests/              # pytest suite
│   ├── requirements.txt
│   ├── Dockerfile          # multi-stage, slim, non-root
│   ├── entrypoint.sh       # runs migrations then uvicorn
│   ├── .dockerignore
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/            # axios instance + error helper
│   │   ├── services/       # API service modules
│   │   ├── context/        # SettingsContext (theme + settings), ToastContext
│   │   ├── hooks/          # useApi data-fetching hook
│   │   ├── components/     # Layout, Modal, StatCard, ConfirmDialog, etc.
│   │   ├── pages/          # Dashboard, Products, Customers, Orders, OrderDetails
│   │   ├── index.css       # Tailwind layers + theme CSS variables
│   │   └── App.jsx
│   ├── tailwind.config.js  # theme tokens (brand green + light/dark surfaces)
│   ├── Dockerfile          # build + nginx serve
│   ├── nginx.conf
│   ├── vercel.json
│   ├── package.json
│   └── .env.example
├── docs/
│   ├── architecture.md
│   ├── deployment.md
│   └── postman_collection.json
├── docker-compose.yml
├── render.yaml
├── .env.example
└── README.md
```

## 🚀 Quick Start (Docker)
**Prerequisites:** Docker Desktop.

```bash
# 1. Clone
git clone <your-repo-url> inventory-management-system
cd inventory-management-system

# 2. Configure environment
cp .env.example .env        # edit POSTGRES_PASSWORD and other values

# 3. Build and run everything
docker compose up --build
```
Then open:
- **Frontend:** http://localhost:3000
- **Backend API docs:** http://localhost:8000/docs
- **Backend health:** http://localhost:8000/health

Stop with `docker compose down` (add `-v` to also drop the database volume).

## 💻 Local Development

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # set DATABASE_URL to a local Postgres
alembic upgrade head               # create schema
uvicorn app.main:app --reload      # http://localhost:8000
```

> Tip: for a zero-setup local run you can point `DATABASE_URL` at SQLite,
> for example `DATABASE_URL="sqlite:///./dev.db"`. The app creates the tables
> on startup, so no Postgres server is required for quick experiments.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env               # VITE_API_URL=http://localhost:8000
npm run dev                        # http://localhost:5173
```

## 🔐 Environment Variables
Never commit real secrets. Only the `.env.example` files are tracked.

**Root (`.env`)**, used by docker-compose: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `BACKEND_PORT`, `FRONTEND_PORT`, `VITE_API_URL`, `BACKEND_CORS_ORIGINS`.

**Backend (`backend/.env`):** `DATABASE_URL`, `BACKEND_CORS_ORIGINS`, `ENVIRONMENT`, `LOW_STOCK_THRESHOLD`, `PROJECT_NAME`.

**Frontend (`frontend/.env`):** `VITE_API_URL`.

## 📖 API Documentation
Interactive Swagger UI is at **`/docs`** and ReDoc is at **`/redoc`**. All endpoints are prefixed with `/api`.

| Method | Endpoint | Description |
| :-- | :-- | :-- |
| POST | `/api/products` | Create a product (unique SKU) |
| GET | `/api/products` | List products (`?search=`) |
| GET | `/api/products/{id}` | Get a product |
| PUT | `/api/products/{id}` | Update a product |
| DELETE | `/api/products/{id}` | Delete a product |
| POST | `/api/customers` | Create a customer (unique email) |
| GET | `/api/customers` | List customers |
| GET | `/api/customers/{id}` | Get a customer |
| DELETE | `/api/customers/{id}` | Delete a customer |
| POST | `/api/orders` | Create an order (auto stock reduction and total) |
| GET | `/api/orders` | List orders |
| GET | `/api/orders/{id}` | Get order details |
| DELETE | `/api/orders/{id}` | Delete an order (restores stock) |
| GET | `/api/dashboard` | Dashboard summary metrics |

A ready-to-import **Postman collection** is at [`docs/postman_collection.json`](docs/postman_collection.json).

### Example: create an order
```bash
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customer_id": 1, "items": [{"product_id": 1, "quantity": 2}]}'
```

## 🧪 Testing
```bash
cd backend
pip install -r requirements.txt
pytest            # runs the full suite (in-memory SQLite)
```
The suite covers product, customer, and order CRUD plus business rules: unique SKU
and email, insufficient-stock rejection, automatic stock reduction, automatic
totals, and stock restoration.

## ☁️ Deployment
Step-by-step instructions for **Render (backend)** and **Vercel (frontend)** are in
[`docs/deployment.md`](docs/deployment.md). A `render.yaml` blueprint and a
`frontend/vercel.json` config are included.

**Submission URLs (fill in after deploying):**
- 🔗 GitHub repository: `https://github.com/<you>/inventory-management-system`
- 🐳 Docker Hub (backend): `https://hub.docker.com/r/<you>/invenza-backend`
- 🌐 Live frontend: `https://<your-app>.vercel.app`
- 🌐 Live backend API: `https://<your-backend>.onrender.com/docs`

## 🛠 Git and Docker Hub Commands

### Git
```bash
git init
git add .
git commit -m "feat: Invenza inventory and order management system"
git branch -M main
git remote add origin https://github.com/<you>/inventory-management-system.git
git push -u origin main
```

### Docker Hub (backend image)
```bash
docker build -t <you>/invenza-backend:latest ./backend
docker tag <you>/invenza-backend:latest <you>/invenza-backend:1.0.0
docker login
docker push <you>/invenza-backend:latest
docker push <you>/invenza-backend:1.0.0
```

## 📸 Screenshots
> Add screenshots after running the app (place images in `docs/screenshots/`).

| Dashboard | Products | Orders |
| :-- | :-- | :-- |
| _dashboard.png_ | _products.png_ | _orders.png_ |

## ✅ Requirement Traceability Matrix
| Assessment Requirement | Implemented File(s) | Status |
| :-- | :-- | :-- |
| Python backend (FastAPI) | `backend/app/main.py` | ✅ |
| React frontend | `frontend/src/**` | ✅ |
| PostgreSQL database | `docker-compose.yml`, `backend/app/database/session.py` | ✅ |
| SQLAlchemy ORM | `backend/app/models/**` | ✅ |
| Alembic migrations | `backend/alembic/**` | ✅ |
| Pydantic validation | `backend/app/schemas/**` | ✅ |
| POST/GET/GET{id}/PUT/DELETE products | `backend/app/routes/products.py` | ✅ |
| POST/GET/GET{id}/DELETE customers | `backend/app/routes/customers.py` | ✅ |
| POST/GET/GET{id}/DELETE orders | `backend/app/routes/orders.py` | ✅ |
| Unique product SKU | `services/product_service.py`, `models/product.py` | ✅ |
| Unique customer email | `services/customer_service.py`, `models/customer.py` | ✅ |
| Stock cannot be negative | `schemas/product.py`, `models/product.py` (CHECK) | ✅ |
| Orders blocked if stock insufficient | `services/order_service.py` | ✅ |
| Auto stock reduction on order | `services/order_service.py` | ✅ |
| Auto total amount calculation | `services/order_service.py` | ✅ |
| Proper error handling and HTTP codes | `core/exceptions.py`, routes | ✅ |
| Request validation | `schemas/**`, FastAPI | ✅ |
| Frontend product/customer/order modules | `frontend/src/pages/**` | ✅ |
| Dashboard (totals and low stock) | `routes/dashboard.py`, `pages/Dashboard.jsx` | ✅ |
| Responsive UI, form validation, states | `frontend/src/**`, Tailwind | ✅ |
| Dark/light theme and persisted settings | `frontend/src/context/SettingsContext.jsx`, `components/Layout.jsx` | ✅ |
| Backend Dockerfile (slim, prod) | `backend/Dockerfile` | ✅ |
| Frontend Dockerfile (prod build) | `frontend/Dockerfile` | ✅ |
| .dockerignore | `backend/.dockerignore`, `frontend/.dockerignore` | ✅ |
| docker-compose (frontend, backend, db) | `docker-compose.yml` | ✅ |
| Named volume for PostgreSQL | `docker-compose.yml` (`pgdata`) | ✅ |
| Environment variables, no hardcoded creds | `.env.example` files, `core/config.py` | ✅ |
| Deployment config (Render and Vercel) | `render.yaml`, `frontend/vercel.json`, `docs/deployment.md` | ✅ |
| Backend tests (pytest) | `backend/tests/**` | ✅ |
| Postman collection | `docs/postman_collection.json` | ✅ |
| README with all sections | `README.md` | ✅ |

---

**License:** MIT
