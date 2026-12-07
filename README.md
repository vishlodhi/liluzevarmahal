# Lilu Zevar Mahal — Dadri Gold & Silver Jewellery Platform

Full-stack Gold & Silver Jewellery Storefront, Owner Admin Panel, and MVC + MongoDB Backend for **Lilu Zevar Mahal (Dadri)**.

## Project Structure
- `backend/` — Node.js + Express MVC REST API with Mongoose schemas (`config/`, `controllers/`, `models/`, `routes/`, `middleware/`, `utils/`, `data/`)
- `frontend/` — Customer Storefront (Live Gold & Silver Rates, ₹1,000 Less Offer, Collections, Buy & Sell Old Gold Desk, Price Calculator, Bag Booking) + `concurrently` runner
- `admin/` — Owner Admin Panel (Live Gold/Silver Rate Manager, Catalog CRUD, Orders & Valuations, Branding Settings)

## Run All 3 Services Locally
From `frontend/`:
```bash
npm run dev
```
This runs:
- Backend API: `http://localhost:5000`
- Storefront Frontend: `http://localhost:5180`
- Admin Panel: `http://localhost:5181` (Default passcode: `lilu@2026`)

## Deployment (Render.com / Vercel)
- **Backend (Render Web Service):** Root Directory `backend`, Build Command `npm install`, Start Command `npm start`, Env Vars: `MONGO_URI`, `JWT_SECRET`, `ADMIN_PASSCODE`.
- **Frontend / Admin (Vercel or Render Static):** Root Directory `frontend` (or `admin`), Build Command `npm run build`, Output `dist`, Env Var: `VITE_API_URL=https://<your-backend-url>`.
