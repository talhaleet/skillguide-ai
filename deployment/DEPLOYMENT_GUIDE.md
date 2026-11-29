# SkillGuide AI — Independent Deployment Guide

SkillGuide AI is architected for completely independent deployments:
- **Database:** Neon PostgreSQL (already migrated through `0004_feedback_table`)
- **Backend API:** Render (Python 3.12 + Uvicorn ASGI)
- **Frontend SPA:** Vercel (React + TypeScript + Vite)

> Never commit `.env` files or secrets to GitHub. Configure all secrets directly in Render and Vercel environment dashboards.

---

## 1. Database (Neon PostgreSQL)

1. Verify your Neon connection string includes `sslmode=require`.
2. Migrations are managed automatically via Alembic (`alembic upgrade head`) during Render builds.

---

## 2. Backend Deployment (Render)

1. Log in to [render.com](https://render.com) and choose **New → Web Service** (or **Blueprint** using `deployment/render.yaml`).
2. Connect GitHub repository `talhaleet/skillguide-ai` (`main` branch).
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt && alembic upgrade head`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/health`
4. Add environment variables (values from your local `backend/.env`, updated for production):
   - `ENVIRONMENT=production`
   - `DEBUG=false`
   - `DATABASE_URL=<your-neon-postgresql-url>`
   - `SECRET_KEY=<strong-random-64-char-secret>`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - `BACKEND_CORS_ORIGINS=https://<your-vercel-app>.vercel.app`
   - Optional AI: `AI_PROVIDER=groq`, `GROQ_API_KEY=<key>`, `GROQ_MODEL=llama-3.3-70b-versatile`
5. Deploy and verify `https://<your-render-service>.onrender.com/health` returns:
   ```json
   {"status":"ok","app":"SkillGuide AI","version":"0.1.0","database":"connected"}
   ```

---

## 3. Frontend Deployment (Vercel)

1. Log in to [vercel.com](https://vercel.com) and click **Add New → Project**.
2. Import `talhaleet/skillguide-ai`.
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add environment variable:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`
5. Deploy (`frontend/vercel.json` handles SPA client-side routing rewrites automatically).

---

## 4. Post-Deployment Verification Checklist

- [ ] `GET https://<render-url>/health` returns HTTP `200` with `"database": "connected"`.
- [ ] `https://<vercel-url>/` loads Public Home, Features, How It Works, About, and Contact pages cleanly.
- [ ] Submitting the Contact Us form stores a record in Neon PostgreSQL and returns a Reference ID.
- [ ] Registering a test account completes the 6-question assessment, opens TaskFlow, creates a project & task, and loads `/analytics` without CORS errors.
