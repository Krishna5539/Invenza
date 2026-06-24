# Deployment Guide

This project deploys the **backend on Render** (free tier) and the **frontend on Vercel** (free tier), with a managed PostgreSQL database. Railway and Fly.io / Netlify are valid alternatives.

---

## 1. Database (Render PostgreSQL / Railway / Neon)

1. Create a free PostgreSQL instance (Render → **New → PostgreSQL**, or Neon.tech).
2. Copy the **Internal/External Connection String**.
3. Convert it to the SQLAlchemy psycopg2 form:
   ```
   postgresql+psycopg2://USER:PASSWORD@HOST:PORT/DBNAME
   ```

---

## 2. Backend on Render

Create **New → Web Service** and connect the GitHub repo.

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Runtime | Docker (uses `backend/Dockerfile`) |
| Build Command | *(handled by Dockerfile)* |
| Start Command | *(handled by Dockerfile entrypoint)* |

If you prefer a **non-Docker** Python environment instead:

| Setting | Value |
| --- | --- |
| Build Command | `pip install -r requirements.txt && alembic upgrade head` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

### Environment variables (Render → Environment)
```
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@HOST:PORT/DBNAME
BACKEND_CORS_ORIGINS=https://your-frontend.vercel.app
ENVIRONMENT=production
LOW_STOCK_THRESHOLD=10
```

After deploy, confirm: `https://your-backend.onrender.com/docs` loads the Swagger UI.

---

## 3. Frontend on Vercel

Import the repo in Vercel.

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### Environment variables (Vercel → Settings → Environment Variables)
```
VITE_API_URL=https://your-backend.onrender.com
```
> `VITE_*` variables are inlined at build time. Re-deploy after changing them.

A `vercel.json` (included in `frontend/`) adds SPA rewrites so client-side routes work.

---

## 4. Connect the two
1. Set the frontend `VITE_API_URL` to the live backend URL.
2. Set the backend `BACKEND_CORS_ORIGINS` to the live frontend URL.
3. Redeploy both. Open the frontend URL and verify the dashboard loads data.

---

## 5. Docker Hub (backend image)

```bash
docker build -t <dockerhub-username>/invenza-backend:latest ./backend
docker login
docker push <dockerhub-username>/invenza-backend:latest
```
