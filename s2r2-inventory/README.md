# S2R2 Inventory Management System — Next.js Edition

> **Stack:** Next.js 14 (App Router) · React · Tailwind CSS · Express.js · Prisma ORM · PostgreSQL

---

## Project Structure

```
s2r2-inventory/
├── backend/                     # Express + Prisma API
│   ├── prisma/
│   │   ├── schema.prisma        # DB models: User, RawMaterial, FinishedProduct, Client, IoTDevice, ActivityLog
│   │   └── seed.js              # Seeds DB with sample data
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT Bearer token guard
│   │   └── routes/
│   │       ├── auth.js          # POST /api/auth/login
│   │       ├── rawMaterials.js  # CRUD /api/raw-materials
│   │       ├── finishedProducts.js # CRUD /api/finished-products
│   │       ├── clients.js       # CRUD /api/clients
│   │       └── dashboard.js     # GET  /api/dashboard/stats
│   ├── server.js                # Express entry point
│   ├── package.json
│   └── .env.example             # Copy → .env and fill in values
│
└── frontend/                    # Next.js App Router
    ├── app/
    │   ├── layout.tsx           # Root layout (dark mode, fonts)
    │   ├── globals.css          # Sidebar styles + Tailwind base
    │   ├── page.tsx             # Dashboard
    │   ├── login/page.tsx       # Login
    │   ├── raw-materials/page.tsx
    │   ├── finished-products/page.tsx
    │   ├── clients/page.tsx
    │   └── reports/page.tsx
    ├── components/
    │   ├── AppShell.tsx         # Auth guard + layout wrapper
    │   ├── Sidebar.tsx          # Collapsible nav sidebar
    │   ├── Header.tsx           # Top bar with theme + user menu
    │   └── ui/StatCard.tsx      # Reusable summary card
    ├── lib/api.ts               # Typed API client (all fetch calls)
    ├── types/index.ts           # Shared TypeScript interfaces
    ├── next.config.js           # Rewrites /api/* → Express :4000
    ├── tailwind.config.js
    └── .env.local.example       # Copy → .env.local
```

---

## Quick Start

### 1. Prerequisites
- Node.js ≥ 18
- PostgreSQL running locally (or a connection string from Supabase / Railway / Neon)

### 2. Backend

```bash
cd backend
cp .env.example .env         # fill in DATABASE_URL, JWT_SECRET
npm install
npm run db:generate          # generate Prisma client
npm run db:migrate           # create tables
npm run db:seed              # seed sample data
npm run dev                  # start Express on :4000
```

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL if not localhost:4000
npm install
npm run dev                         # start Next.js on :3000
```

Open **http://localhost:3000** and sign in:

| Username | Password    | Role  |
|----------|-------------|-------|
| s2r2     | s2r2@2025   | Admin |
| admin    | admin123    | Admin |

---

## API Reference

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/login             | Get JWT token            |
| GET    | /api/dashboard/stats        | Aggregated dashboard data|
| GET    | /api/raw-materials          | List raw materials       |
| POST   | /api/raw-materials          | Create raw material      |
| PUT    | /api/raw-materials/:id      | Update raw material      |
| DELETE | /api/raw-materials/:id      | Delete raw material      |
| GET    | /api/finished-products      | List finished products   |
| POST   | /api/finished-products      | Create finished product  |
| PUT    | /api/finished-products/:id  | Update finished product  |
| DELETE | /api/finished-products/:id  | Delete finished product  |
| GET    | /api/clients                | List clients             |
| POST   | /api/clients                | Create client            |
| PUT    | /api/clients/:id            | Update client            |
| DELETE | /api/clients/:id            | Delete client            |
| GET    | /api/clients/export/pdf     | Export payload for PDF   |

All endpoints except `/api/auth/login` require:
```
Authorization: Bearer <token>
```

---

## Deployment Notes

- Copy `s2r2-logo.jpg` into `frontend/public/s2r2-logo.jpg`
- Set `FRONTEND_URL` in backend `.env` to your production domain (CORS)
- Set `NEXT_PUBLIC_API_URL` in frontend `.env.local` to your API domain
- Run `npm run build` in frontend for production build
- Use PM2 or a process manager for the Express backend
