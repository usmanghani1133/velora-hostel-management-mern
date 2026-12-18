# Velora Hostel Management System (MERN Stack)

A clean, beginner-friendly, full-stack educational web application built with the **MERN Stack** (**MongoDB**, **Express.js**, **React.js**, **Node.js**) and **Bootstrap 5** for managing hostel students, rooms, and room allocations.

> **Educational Project Notice:** This project is an independent academic implementation designed for BS Software Engineering practical demonstrations and university viva examinations.

---

## 1. Project Introduction

Hostel administrators often struggle with manual paper registers or disconnected spreadsheets when tracking student admissions, bed availability, and room assignments. **Velora Hostel Management System** provides a centralized, web-based administration portal where an authorized hostel administrator can securely register, sign in, view real-time hostel occupancy statistics, manage student and room records, and allocate or release hostel beds with enforced validation rules.

---

## 2. Project Objectives

- Implement a clean, separated **Client–Server REST API architecture** using React (Vite) on the frontend and Express.js on the backend.
- Store and retrieve persistent hostel records in a dedicated local MongoDB database (`velora_hostel_db`).
- Secure admin access using **bcryptjs** password hashing and **JWT (JSON Web Token)** authentication.
- Provide complete **CRUD (Create, Read, Update, Delete)** functionality for Students and Rooms.
- Enforce real-world **Room Allocation business rules** (no duplicate active allocations per student, no over-capacity bookings, automatic occupancy synchronization on allocation and release).
- Maintain clean, readable JavaScript code suitable for learning and explaining during a university viva.

---

## 3. Technologies Used

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) | Core web structure, custom styling, and client logic |
| **UI Library** | React.js (Vite) & Bootstrap 5 | Functional components (`useState`, `useEffect`), responsive UI, modals, and tables |
| **Routing** | React Router DOM (`v6`) | Public navigation and JWT-protected admin routes |
| **Backend** | Node.js & Express.js | RESTful API server, routing, middleware, and error handling |
| **Database** | MongoDB & Mongoose ODM | NoSQL document storage and schema modeling |
| **Security** | JWT (`jsonwebtoken`) & `bcryptjs` | Token-based route protection and password hashing |
| **Config** | `dotenv` & `cors` | Environment configuration and cross-origin communication |

---

## 4. Main Features

1. **Public Landing Page**: Navigation bar, Hero section, About Velora, Main Features, Why Choose Velora, Contact section, and Footer.
2. **Admin Authentication**:
   - Signup with field validation, email format check, password confirmation, and `bcryptjs` hashing.
   - Signin with `bcrypt.compare` verification, JWT generation, and `localStorage` session persistence.
   - Protected dashboard and management routes (`ProtectedRoute`) plus Logout functionality.
3. **Live Admin Dashboard**:
   - Real-time MongoDB counts for Total Students, Total Rooms, Available Rooms, and Occupied Rooms.
   - Recent Students table, Recent Allocations table, and Quick Action shortcuts.
4. **Student Management (CRUD)**:
   - Add, view, edit, delete, and search students by name or email.
   - Captures Full Name, Email, Phone Number, CNIC, Address, and Registration Date.
   - Prevents deleting a student who currently holds an active room allocation.
5. **Room Management (CRUD)**:
   - Add, view, edit, and delete rooms (`Single`, `Double`, `Triple`, `Shared`).
   - Automatically calculates Available Capacity and displays `Available` / `Full` status badges.
   - Validates room capacity against occupied beds and prevents deleting rooms with active allocations.
6. **Room Allocation & Release**:
   - Assign available rooms to unallocated students with Allocation Date and Monthly Fee.
   - Automatically increments `occupiedBeds` and flips room status to `Full` when capacity is reached.
   - Release an active room allocation (`PUT /api/allocations/:id/release`) to decrement occupancy and restore availability.

---

## 5. Folder Structure

```text
velora-hostel-management-mern/
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   │   └── hero-hostel.svg
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Signin.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Students.jsx
│   │   │   ├── Rooms.jsx
│   │   │   └── Allocations.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── variables.css
│   │   │   ├── global.css
│   │   │   ├── layout.css
│   │   │   ├── components.css
│   │   │   ├── landing.css
│   │   │   ├── auth.css
│   │   │   ├── dashboard.css
│   │   │   ├── students.css
│   │   │   ├── rooms.css
│   │   │   └── allocations.css
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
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

## 6. Database Information

- **Database Engine:** Local MongoDB (`127.0.0.1:27017`)
- **Database Name:** `velora_hostel_db`
- **Collections:**
  1. `users` — Admin accounts (`fullName`, `email`, hashed `password`, timestamps).
  2. `students` — Student directory (`fullName`, `email`, `phoneNumber`, `cnic`, `address`, `registrationDate`, timestamps).
  3. `rooms` — Hostel rooms (`roomNumber`, `roomType`, `totalCapacity`, `occupiedBeds`, `monthlyFee`, `status`, timestamps).
  4. `allocations` — Bed assignments (`student` ObjectId ref, `room` ObjectId ref, `allocationDate`, `monthlyFee`, `status`, `releasedAt`, timestamps).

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
- **MongoDB Community Server** installed and running locally on port `27017`
- **MongoDB Compass** (optional, for inspecting database records visually)

### Step 1: Configure Backend Environment
Inside `backend/`, copy `.env.example` to `.env`:

```bash
cd backend
cp .env.example .env
```

Update `JWT_SECRET` in `backend/.env` with your own secret string:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/velora_hostel_db
JWT_SECRET=your_local_jwt_secret_key
CLIENT_URL=http://localhost:5173
```

### Step 2: Install Dependencies
Install backend and frontend dependencies separately:

```bash
cd backend
npm install

cd ../frontend
npm install
```

---

## 9. How to Run Backend

Make sure your local MongoDB service is running, then start the Express API server:

```bash
cd backend
npm run dev
```

Or for standard Node execution:

```bash
npm start
```

Or, after configuring `backend/.env.atlas` from `backend/.env.atlas.example`, start against MongoDB Atlas without modifying your local `.env`:

```bash
npm run start:atlas
```

The backend API will run at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

---

## 10. How to Run Frontend

Open a second terminal window and start the Vite development server:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 11. MongoDB Compass Instructions

1. Open **MongoDB Compass** on your computer.
2. Connect using the URI:
   ```text
   mongodb://127.0.0.1:27017
   ```
3. Click **Connect**.
4. In the left sidebar, click on the **`velora_hostel_db`** database (created automatically once the backend saves its first document).
5. Inspect the four collections:
   - **`users`** — Notice that `password` is stored as a secure bcrypt hash (never plain text).
   - **`students`** — Contains all registered student documents.
   - **`rooms`** — Displays `totalCapacity`, `occupiedBeds`, and `status` (`Available` or `Full`).
   - **`allocations`** — Displays `student` and `room` ObjectId references along with `status` (`Active` or `Released`).

---

## 12. Screenshots Section

Add screenshots of your running application before pushing to GitHub (`docs/screenshots/` or similar folder):

| Screen | Description | Preview |
| :--- | :--- | :--- |
| **Landing Page** | Public homepage with Hero, Features, and Navigation | *Add screenshot after demo capture* |
| **Sign Up & Sign In** | Admin authentication screens | *Add screenshot after demo capture* |
| **Admin Dashboard** | Live MongoDB statistics and recent tables | *Add screenshot after demo capture* |
| **Student Management** | Student CRUD table, search, and modal form | *Add screenshot after demo capture* |
| **Room Management** | Room CRUD table showing capacity and status badges | *Add screenshot after demo capture* |
| **Room Allocation** | Allocation form and Active/Released table | *Add screenshot after demo capture* |
| **MongoDB Compass** | Live documents inside `velora_hostel_db` | *Add screenshot after demo capture* |

---

## GitHub Repository Preparation

Ensure `.env` and `node_modules/` remain excluded via `.gitignore`, then initialize and commit to your public `velora-hostel-management-mern` repository after reviewing all files:

```bash
git init
git status
git add .
git commit -m "Initial commit: Velora Hostel Management System (MERN Stack)"
git branch -M main
git remote add origin https://github.com/<your-username>/velora-hostel-management-mern.git
git push -u origin main
```
