# Secure Note-Taking Application

A full-stack, role-based **Secure Note-Taking Application** built with **Node.js, Express, TypeScript, MongoDB (Mongoose), React, and Tailwind CSS**. It supports JWT authentication, strict Zod request validation, paginated note management, and an Admin dashboard with user management and MongoDB aggregation analytics.

---

## Live Deployments

* **Frontend (Vercel):** https://secure-note-taking-application-chi.vercel.app
* **Backend API (Render):** https://secure-note-taking-application-qwwr.onrender.com
* **API Health Check:** https://secure-note-taking-application-qwwr.onrender.com/api/health

---

## Features

### Authentication & Security
* **User Registration & Login** with `bcryptjs` password hashing (12 salt rounds) and `jsonwebtoken` (`1d` expiry)
* **Role-Based Access Control (RBAC)** separating `user` and `admin` permissions via `protect` and `adminOnly` middleware
* **Strict Input Validation** using `zod` (`.strict()` schemas, strong password policy, 24-char ObjectId checks)
* **HTTP Hardening** with `helmet`, origin-restricted `cors` (`FRONTEND_ORIGIN`), and `10kb` JSON payload limit

### User Features
* Create, list (paginated), update, and delete personal notes (`Note` documents scoped to `req.user._id`)
* View authenticated profile (`GET /api/auth/me`)

### Admin Features
* Full user management (create, list with pagination, update, delete user + cascade delete of that user's notes, self-deletion guard)
* View all notes across all users with populated author info (`name`, `email`)
* **Aggregation Analytics:** Group users by interests (`$unwind`, `$group`, `$sort`)
* **Cross-Collection Lookup:** Retrieve a user and their posts via `$lookup` (`users` → `posts`)

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js, Express 5, TypeScript, Mongoose 9, MongoDB Atlas, Zod 4, JWT, bcryptjs, Helmet, CORS |
| **Frontend** | React 19, TypeScript, Vite 8, React Router 7, Axios, Tailwind CSS |
| **Testing** | Node.js built-in test runner (`node:test`) with `tsx`, `node:assert/strict` |
| **Hosting** | Render (Backend Web Service), Vercel (Frontend SPA) |

---

## Architecture & Design

### Use Case Diagram
![Use Case Diagram](./backend/Use-case%20Diagram.jpg)

### Database Design
![Database Design](./backend/Database%20Design.png)

**Collections & Indexes:**
* **`users`**: `name`, `email` (unique), `password` (`select: false`), `role` (`"user" | "admin"`), `interests` (`string[]`), timestamps, index on `{ createdAt: -1, _id: -1 }`
* **`notes`**: `userId` (ref `User`), `title`, `content`, timestamps, indexes on `{ userId: 1, createdAt: -1, _id: -1 }` and `{ createdAt: -1, _id: -1 }`
* **`posts`**: `userId` (ref `User`), `title`, `content`, timestamps, index on `{ userId: 1 }`

---

## Project Structure

```text
Secure Note-Taking Application/
├── .gitignore
├── README.md
├── backend/
│   ├── src/
│   │   ├── config/db.ts
│   │   ├── controllers/
│   │   │   ├── admin.controller.ts
│   │   │   ├── auth.controller.ts
│   │   │   └── note.controller.ts
│   │   ├── middlewares/
│   │   │   ├── admin.middleware.ts
│   │   │   ├── auth.middleware.ts
│   │   │   └── validate.middleware.ts
│   │   ├── models/
│   │   │   ├── note.model.ts
│   │   │   ├── post.model.ts
│   │   │   └── user.model.ts
│   │   ├── routes/
│   │   │   ├── admin.routes.ts
│   │   │   ├── auth.routes.ts
│   │   │   └── note.routes.ts
│   │   ├── scripts/seedAdmin.ts
│   │   ├── types/express.d.ts
│   │   ├── utils/generateToken.ts
│   │   ├── validations/
│   │   │   ├── admin.validation.ts
│   │   │   ├── auth.validation.ts
│   │   │   └── note.validation.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/api.test.ts
│   ├── .env.example
│   ├── Database Design.png
│   ├── TESTING.md
│   ├── Use-case Diagram.jpg
│   ├── package.json
│   ├── test-results.png
│   └── tsconfig.json
└── frontend/
    ├── public/
    ├── src/
    │   ├── api/axios.ts
    │   ├── components/
    │   │   ├── Navbar.tsx
    │   │   ├── Pagination.tsx
    │   │   └── ProtectedRoute.tsx
    │   ├── context/AuthContext.tsx
    │   ├── pages/
    │   │   ├── AdminNotes.tsx
    │   │   ├── Interests.tsx
    │   │   ├── Login.tsx
    │   │   ├── Notes.tsx
    │   │   ├── Posts.tsx
    │   │   ├── Register.tsx
    │   │   └── Users.tsx
    │   ├── types/index.ts
    │   ├── App.tsx
    │   ├── index.css
    │   └── main.tsx
    ├── .env.example
    ├── package.json
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vercel.json
    └── vite.config.ts
```

---

## API Endpoints

Base URL (local): `http://localhost:5000/api`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Authenticated | Get current user's profile |
| `POST` | `/api/notes` | Authenticated | Create a new note |
| `GET` | `/api/notes` | Authenticated | Get paginated notes for current user |
| `PATCH` | `/api/notes/:id` | Authenticated | Update a note owned by current user |
| `DELETE` | `/api/notes/:id` | Authenticated | Delete a note owned by current user |
| `POST` | `/api/admin/users` | Admin | Create a user (`user` or `admin`) |
| `GET` | `/api/admin/users` | Admin | List all users (paginated) |
| `PATCH` | `/api/admin/users/:id` | Admin | Update user details or role |
| `DELETE` | `/api/admin/users/:id` | Admin | Delete a user and their notes |
| `GET` | `/api/admin/notes` | Admin | List all notes across all users |
| `GET` | `/api/admin/analytics/users-by-interest` | Admin | Aggregate users grouped by interest |
| `GET` | `/api/admin/users/:id/posts` | Admin | Fetch a user and their posts via `$lookup` |

---

## Local Development Setup

### Prerequisites
* Node.js `v20+`
* MongoDB Atlas cluster (or local MongoDB URI)

### 1. Clone the repository
```bash
git clone https://github.com/arFaisal043/Secure-Note-Taking-Application.git
cd "Secure-Note-Taking-Application"
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` based on [`backend/.env.example`](./backend/.env.example):
```env
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development

ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=StrongAdminPassword@123
```
*(Optional: if your local network refuses `mongodb+srv://` DNS SRV lookups, you can also set `DNS_SERVERS=8.8.8.8,1.1.1.1` locally. Do **not** set `DNS_SERVERS` on Render.)*

Seed the initial admin user (one-time) and start the dev server:
```bash
npm run seed:admin
npm run dev
```

### 3. Frontend Setup
Open a new terminal in `frontend/`:
```bash
cd frontend
npm install
```

Create `frontend/.env` based on [`frontend/.env.example`](./frontend/.env.example):
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend dev server:
```bash
npm run dev
```

---

## Testing

The backend includes an automated API test suite in [`backend/tests/api.test.ts`](./backend/tests/api.test.ts) covering all 15 API endpoints (16 test cases total, stubbing Mongoose operations so no live DB is required). See [`backend/TESTING.md`](./backend/TESTING.md) for details.

```bash
cd backend
npm test
```

### Test Results (16/16 Passing)
![Test Results](./backend/test-results.png)

---

## Deployment

### Backend (Render)
* **Root Directory:** `backend`
* **Build Command:** `npm install --include=dev && npm run build`
* **Start Command:** `npm start`
* **Health Check Path:** `/api/health`
* **Environment Variables:** `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `FRONTEND_ORIGIN=https://secure-note-taking-application-chi.vercel.app`

### Frontend (Vercel)
* **Root Directory:** `frontend`
* **Framework Preset:** `Vite`
* **Build Command:** `npm run build`
* **Output Directory:** `dist`
* **SPA Routing:** Configured via [`frontend/vercel.json`](./frontend/vercel.json)
* **Environment Variable:** `VITE_API_URL=https://secure-note-taking-application-qwwr.onrender.com/api`
