# Velora Hostel Management System (MERN Stack)

A clean, beginner-friendly, full-stack educational web application built with the **MERN Stack** (**MongoDB**, **Express.js**, **React.js**, **Node.js**), **Bootstrap 5**, and **Framer Motion** for managing hostel students, rooms, and bed allocations.

> **Educational Project Notice:** This project is an independent academic implementation designed for BS Software Engineering practical demonstrations and university viva examinations.

---

## 1. Project Introduction

Hostel administrators often struggle with manual paper registers or disconnected spreadsheets when tracking student admissions, bed availability, and room assignments. **Velora Hostel Management System** provides a modern, monochrome public landing experience paired with a secure, centralized administration portal where an authorized hostel administrator can register, sign in, view real-time MongoDB occupancy statistics, manage student and room records, and allocate or release hostel beds with enforced validation rules.

---

## 2. Project Objectives

- Implement a clean, separated **Client–Server REST API architecture** using React (Vite) on the frontend and Express.js on the backend.
- Organize the frontend cleanly into dedicated **`public/`** (marketing & onboarding) and **`admin/`** (protected hostel operations) folders sharing one unified **Black & White luxury SaaS** design system.
- Enhance interactions across both public pages and the admin panel using **Framer Motion** animations while respecting OS reduced-motion preferences (`MotionConfig`).
- Store and retrieve persistent hostel records in **MongoDB** (`velora_hostel_db` locally or via MongoDB Atlas).
- Secure admin access using **bcryptjs** password hashing and **JWT (JSON Web Token)** authentication.
- Enforce real-world **Room Allocation business rules** (no duplicate active allocations per student, no over-capacity bookings, automatic occupancy synchronization on allocation and release).

---

## 3. Technologies Used

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | HTML5, CSS3, JavaScript (ES6+) | Semantic structure, modular CSS tokens, client logic |
| **UI & Motion** | React.js (Vite), Bootstrap 5, Framer Motion | Functional components (`useState`, `useEffect`), responsive grids/tables/modals, smooth animations with reduced-motion support |
| **Routing** | React Router DOM (`v6`) | Public navigation and JWT-protected admin routes |
| **Backend** | Node.js & Express.js | RESTful API server, routing, middleware, and sanitized error handling |
| **Database** | MongoDB & Mongoose ODM | NoSQL document storage, schema validation, and partial unique indexes |
| **Security** | JWT (`jsonwebtoken`) & `bcryptjs` | Stateless bearer token protection and salted password hashing |
| **Config** | `dotenv` & `cors` | Environment configuration and origin-restricted CORS |

---

## 4. Architecture & Layer Explanations

### Public Frontend (`frontend/src/public/`)
- Styled with a luxury minimal **Black & White** monochrome design system scoped inside `.velora-public` (`public/styles/`).
- **`components/Navbar.jsx` & `components/Footer.jsx`**: Sticky frosted monochrome navbar with section scroll links (`Home`, `About`, `Features`, `Contact`), auth buttons (`Sign In`, `Get Started`), animated mobile drawer, and obsidian footer.
- **`components/DashboardPreview.jsx`**: Interactive hero mockup showcasing sample occupancy metrics and animated room/bed sync tabs using Framer Motion `AnimatePresence` and `layoutId`.
- **`pages/Landing.jsx`**: Staggered hero entrance, About & 3-Step Workflow section, 6-card Features bento grid, dark architectural "Why Choose Velora" strip, and Contact section.
- **`pages/Signup.jsx` & `pages/Signin.jsx`**: Split-screen monochrome admin registration and login pages with inline field validation, password toggles, strength meter, and clean API feedback.

### Admin Frontend (`frontend/src/admin/`)
- Protected behind `ProtectedRoute.jsx`, which verifies a valid non-expired JWT before rendering admin workspaces, and styled in the same **Black & White** obsidian, charcoal, and crisp white theme as the public website.
- **`components/Sidebar.jsx`**: Persistent deep black (`#09090b`) collapsible desktop sidebar and Framer Motion mobile drawer (`Dashboard`, `Students`, `Rooms`, `Allocations`, `Logout`) with clear white active indicators.
- **`components/AdminHeader.jsx`**: Sticky top header bar rendering the current breadcrumb trail, page title, welcome subtitle, primary action slot, and signed-in admin profile chip.
- **`pages/Dashboard.jsx`**: Displays live MongoDB KPIs (**Total Students**, **Total Rooms**, **Occupied Beds**, **Available Beds**), an animated inline SVG occupancy donut ring & utilization bar, Quick Actions, Recent Students & Recent Allocations tables, and a **Recent Activity** feed sorted chronologically from actual MongoDB timestamps.
- **`pages/Students.jsx`**: Complete Student CRUD (Add, View, Debounced Search, Allocation Status Filter, Sort, Edit, Delete confirmation) with live summary counters and Framer Motion modals.
- **`pages/Rooms.jsx`**: Complete Room CRUD (`Single`, `Double`, `Triple`, `Shared`), summary counters, type/status filters, animated bed capacity bars, and resident modal inspection.
- **`pages/Allocations.jsx`**: Rule-checked Room Allocation & Release workspace displaying bed occupancy indicators per lease, status filters, live preview, and animated confirmation modals.

### Shared Frontend Layer (`frontend/src/services/` & `frontend/src/styles/`)
- **`services/api.js`**: Centralizes `fetch()` REST calls, `Authorization: Bearer <token>` injection, token validation helpers, clean 5xx/network error normalization, and date/currency formatters.
- **`styles/`**: Shared base CSS tokens (`variables.css`), typography/focus accessibility (`global.css`), and reusable modals/badges/tables (`components.css`).

### Backend (`backend/`)
- **`src/server.js`**: Initializes Express, CORS origin normalization, JSON parsing, `/api/health` readiness check, REST route mounts, 404 handler, and centralized error middleware (logs technical DB errors on server logs while returning clean messages to clients).
- **`src/config/db.js`**: Connects Mongoose to MongoDB (`MONGO_URI` or local fallback) and caches/reuses active connections cleanly for both local runs and serverless deployments.
- **`src/middleware/authMiddleware.js`**: Verifies JWT bearer tokens and attaches authenticated admin records to `req.user`.
- **`src/models/`, `controllers/`, `routes/`**: Strict MVC-style separation across Users, Students, Rooms, Allocations, and Dashboard aggregations.

### Database (`velora_hostel_db`)
- **Collections**:
  1. `users` — Admin accounts (`fullName`, `email`, bcrypt-hashed `password`, timestamps).
  2. `students` — Student directory (`fullName`, `email`, `phoneNumber`, `cnic`, `address`, `registrationDate`, timestamps).
  3. `rooms` — Hostel rooms (`roomNumber`, `roomType`, `totalCapacity`, `occupiedBeds`, `monthlyFee`, `status`, timestamps).
  4. `allocations` — Bed assignments (`student` ObjectId ref, `room` ObjectId ref, `allocationDate`, `monthlyFee`, `status`, `releasedAt`, timestamps) with a partial unique index preventing two `Active` allocations for one student.

---

## 5. Folder Structure

```text
velora-hostel-management-mern/
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── public/
│   │   │   ├── components/
│   │   │   │   ├── DashboardPreview.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── Navbar.jsx
│   │   │   ├── pages/
│   │   │   │   ├── Landing.jsx
│   │   │   │   ├── Signin.jsx
│   │   │   │   └── Signup.jsx
│   │   │   └── styles/
│   │   │       ├── auth.css
│   │   │       ├── landing.css
│   │   │       └── public.css
│   │   ├── admin/
│   │   │   ├── components/
│   │   │   │   ├── AdminHeader.jsx
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── pages/
│   │   │   │   ├── Allocations.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Rooms.jsx
│   │   │   │   └── Students.jsx
│   │   │   └── styles/
│   │   │       ├── admin-layout.css
│   │   │       ├── allocations.css
│   │   │       ├── dashboard.css
│   │   │       ├── rooms.css
│   │   │       └── students.css
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── components.css
│   │   │   ├── global.css
│   │   │   └── variables.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .vercelignore
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── backend/
│   ├── api/
│   │   └── index.js
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Student.js
│   │   │   ├── Room.js
│   │   │   └── Allocation.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── studentController.js
│   │   │   ├── roomController.js
│   │   │   ├── allocationController.js
│   │   │   └── dashboardController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── studentRoutes.js
│   │   │   ├── roomRoutes.js
│   │   │   ├── allocationRoutes.js
│   │   │   └── dashboardRoutes.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   └── server.js
│   ├── .env.example
│   ├── .env.atlas.example
│   ├── .vercelignore
│   ├── package.json
│   └── vercel.json
│
├── README.md
├── VIVA_PREPARATION.md
└── .gitignore
```

---

## 6. Main Application Workflow

1. **Public Entry (`/`):** Visitors browse the Black & White landing page (`Home`, `About`, `Features`, `Contact`) and interactive Dashboard Preview, then click **Get Started** or **Sign In**.
2. **Admin Onboarding (`/signup` -> `/signin`):** The admin registers with validation (`bcryptjs` password hashing in `users`), signs in, and receives a signed JWT stored for session requests.
3. **Hostel Configuration (`/rooms` & `/students`):** The admin adds hostel rooms (`Single`, `Double`, `Triple`, `Shared`) with capacities and fees, and registers students with CNIC, contact details, and address.
4. **Bed Allocation & Release (`/allocations`):** Selecting an unallocated student and an available room atomically increments `occupiedBeds`, switches room status to `Full` if capacity is reached, and updates live `/dashboard` KPIs. Releasing an allocation reverses occupancy cleanly.

---

## 7. API Endpoints

### Authentication (Public)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Register a new admin account (hashes password with bcryptjs) |
| `POST` | `/api/auth/signin` | Verify credentials and issue a signed JWT |

### Dashboard (JWT Protected)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Fetch live MongoDB counts, recent students, and recent allocations |

### Students (JWT Protected)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/students` | List all students (supports `?search=` by name or email) |
| `GET` | `/api/students/:id` | Get a single student by ID |
| `POST` | `/api/students` | Create a new student record |
| `PUT` | `/api/students/:id` | Update an existing student record |
| `DELETE` | `/api/students/:id` | Delete a student (blocked if active allocation exists) |

### Rooms (JWT Protected)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/rooms` | List all hostel rooms |
| `GET` | `/api/rooms/:id` | Get a single room by ID |
| `POST` | `/api/rooms` | Create a new room |
| `PUT` | `/api/rooms/:id` | Update room details (capacity cannot go below occupied beds) |
| `DELETE` | `/api/rooms/:id` | Delete a room (blocked if active allocations exist) |

### Allocations (JWT Protected)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/allocations` | List all room allocations (supports `?status=Active\|Released`) |
| `POST` | `/api/allocations` | Allocate a room to a student and increment room occupancy |
| `PUT` | `/api/allocations/:id/release` | Release an active allocation and decrement room occupancy |
| `DELETE` | `/api/allocations/:id` | Delete an allocation record (syncs room occupancy if active) |

---

## 8. Installation Guide

### Prerequisites
- **Node.js** (v18 or later recommended) & **npm**
- **MongoDB Community Server** running locally on port `27017` (or a **MongoDB Atlas** cluster URI)
- **MongoDB Compass** (optional, for visually inspecting records)

### Step 1: Configure Backend Environment
Inside `backend/`, copy `.env.example` to `.env`:

```bash
cd backend
cp .env.example .env
```

Update `JWT_SECRET` in `backend/.env` with your secret key:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/velora_hostel_db
JWT_SECRET=your_local_jwt_secret_key
CLIENT_URL=http://localhost:5173
```

### Step 2: Configure Frontend Environment (Optional Locally)
`frontend/src/services/api.js` defaults to `http://localhost:5000/api` locally. For custom API origins, copy `frontend/.env.example` to `frontend/.env`.

### Step 3: Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

---

## 9. How to Run Backend & Frontend

### Start Backend
```bash
cd backend
npm run dev
```
Or standard Node execution:
```bash
npm start
```
Or, using `backend/.env.atlas` for MongoDB Atlas without changing local `.env`:
```bash
npm run start:atlas
```
The Express API runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### Start Frontend
Open a second terminal window:
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 10. MongoDB Compass Instructions

1. Open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017` (or your Atlas URI).
2. Open the **`velora_hostel_db`** database.
3. Inspect the four collections (`users`, `students`, `rooms`, `allocations`) to confirm bcrypt-hashed passwords, room occupancies, and allocation references.
