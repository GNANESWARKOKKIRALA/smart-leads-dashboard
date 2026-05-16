# 🚀 Smart Leads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack (MongoDB, Express.js, React, Node.js) using TypeScript throughout.

## 📋 Features

- ✅ JWT-based Authentication (Register / Login / Protected Routes)
- ✅ Role-Based Access Control (Admin & Sales roles)
- ✅ Full CRUD for Leads (Create, Read, Update, Delete)
- ✅ Advanced Filtering — Status, Source, Search (debounced), Sort
- ✅ Backend Pagination (10 per page, with metadata)
- ✅ CSV Export
- ✅ Dark Mode Support
- ✅ Responsive UI (Mobile + Desktop)
- ✅ Loading & Empty States
- ✅ Form Validation (frontend + backend)
- ✅ Docker Setup

## 🛠️ Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, TypeScript, TailwindCSS, Zustand, React Router v6 |
| Backend   | Node.js, Express.js, TypeScript     |
| Database  | MongoDB + Mongoose                  |
| Auth      | JWT + bcryptjs                      |
| Dev Tools | Vite, Nodemon, ts-node              |
| DevOps    | Docker, Docker Compose, Nginx       |

---

## 📁 Project Structure

```
smart-leads-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/        # DB connection
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express routers
│   │   ├── types/         # TypeScript interfaces
│   │   └── index.ts       # App entry point
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   ├── auth/
│   │   │   ├── layout/
│   │   │   ├── leads/
│   │   │   └── ui/
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Route-level page components
│   │   ├── services/      # API calls (axios)
│   │   ├── store/         # Zustand state management
│   │   ├── types/         # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites

- Node.js v18+
- MongoDB (local install or MongoDB Atlas)
- npm or yarn

---

### Step 1 — Clone & Setup Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-leads
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Install dependencies and start:
```bash
npm install
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### Step 2 — Setup Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🐳 Docker Setup (One Command)

```bash
# From the root of the project
docker-compose up --build
```

- Frontend → http://localhost:5173
- Backend → http://localhost:5000
- MongoDB → localhost:27017

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

#### POST `/auth/register`
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "sales"  // "admin" | "sales"
}
```

#### POST `/auth/login`
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

#### GET `/auth/profile`
Headers: `Authorization: Bearer <token>`

---

### Leads (All require Auth header)

#### GET `/leads`
Query params:
- `page` (default: 1)
- `limit` (default: 10)
- `search` — name or email
- `status` — `New | Contacted | Qualified | Lost`
- `source` — `Website | Instagram | Referral`
- `sort` — `latest | oldest`

#### POST `/leads`
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "status": "New",
  "source": "Instagram",
  "notes": "Interested in premium plan"
}
```

#### GET `/leads/:id`

#### PUT `/leads/:id`
Same fields as POST (all optional)

#### DELETE `/leads/:id`

#### GET `/leads/export`
Returns CSV file download

#### GET `/leads/stats`
Returns status & source distribution counts

---

## 🔐 Role-Based Access

| Action              | Admin | Sales |
|---------------------|-------|-------|
| View all leads      | ✅    | ❌ (own only) |
| Create lead         | ✅    | ✅    |
| Edit any lead       | ✅    | ❌ (own only) |
| Delete any lead     | ✅    | ❌ (own only) |
| Export CSV          | ✅    | ✅    |
| View stats          | ✅    | ✅    |

---

## 👨‍💻 Development Scripts

### Backend
```bash
npm run dev      # Start with hot reload
npm run build    # Compile TypeScript
npm run start    # Run compiled JS
```

### Frontend
```bash
npm run dev      # Vite dev server
npm run build    # Production build
npm run preview  # Preview production build
```
