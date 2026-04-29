# ⚡ TaskFlow — Student Task & Resource Manager

A full-stack web application for students to manage tasks, track progress, and organize learning resources.

---

## 🗂️ Project Structure

```
student-task-manager/
├── client/                     # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── AppLayout.js    # Sidebar + layout shell
│   │   ├── context/
│   │   │   └── AuthContext.js  # Global auth state (JWT)
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── Dashboard.js
│   │   │   ├── TasksPage.js
│   │   │   └── ResourcesPage.js
│   │   ├── utils/
│   │   │   └── api.js          # Axios instance with JWT interceptor
│   │   ├── App.js              # Router + protected routes
│   │   ├── index.css           # Global styles
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
├── server/                     # Node/Express backend
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── middleware/
│   │   └── auth.js             # JWT verification middleware
│   ├── models/
│   │   ├── User.js             # User schema (bcrypt hashing)
│   │   ├── Task.js             # Task schema (linked to user)
│   │   └── Resource.js         # Resource schema (link or file)
│   ├── routes/
│   │   ├── auth.js             # /api/auth/*
│   │   ├── tasks.js            # /api/tasks/*
│   │   └── resources.js        # /api/resources/*
│   ├── uploads/                # (auto-created) Uploaded files
│   ├── .env.example
│   ├── index.js                # Express server entry point
│   └── package.json
│
├── package.json                # Root scripts for running both
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16+ ([download](https://nodejs.org))
- **MongoDB** running locally OR a MongoDB Atlas URI ([atlas](https://www.mongodb.com/atlas))
- **npm** (comes with Node.js)

---

### 1. Clone & Install

```bash
# Install root dev dependency (concurrently)
npm install

# Install both server and client dependencies
npm run install:all
```

Or manually:
```bash
cd server && npm install
cd ../client && npm install
```

---

### 2. Configure Environment Variables

**Server** — copy and edit:
```bash
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student_task_manager
JWT_SECRET=your_long_random_secret_here
JWT_EXPIRE=7d
```

> For MongoDB Atlas, replace MONGODB_URI with your connection string:
> `mongodb+srv://<user>:<password>@cluster.mongodb.net/student_task_manager`

**Client** — copy and edit:
```bash
cp client/.env.example client/.env
```

Edit `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

### 3. Run the App

**Run both frontend and backend together:**
```bash
npm run dev
```

**Or run separately:**
```bash
# Terminal 1 — Backend (port 5000)
npm run start:server

# Terminal 2 — Frontend (port 3000)
npm run start:client
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔌 API Reference

### Auth Routes — `/api/auth`

| Method | Endpoint        | Auth | Description          |
|--------|-----------------|------|----------------------|
| POST   | `/register`     | No   | Create new account   |
| POST   | `/login`        | No   | Login, returns JWT   |
| GET    | `/me`           | Yes  | Get current user     |

### Task Routes — `/api/tasks`

| Method | Endpoint        | Auth | Description                  |
|--------|-----------------|------|------------------------------|
| GET    | `/`             | Yes  | Get tasks (filter: `?status=pending\|completed`) |
| POST   | `/`             | Yes  | Create task                  |
| PUT    | `/:id`          | Yes  | Update task                  |
| DELETE | `/:id`          | Yes  | Delete task                  |
| GET    | `/stats`        | Yes  | Get total/completed/pending  |

### Resource Routes — `/api/resources`

| Method | Endpoint        | Auth | Description              |
|--------|-----------------|------|--------------------------|
| GET    | `/`             | Yes  | Get all resources        |
| POST   | `/`             | Yes  | Add resource (link/file) |
| DELETE | `/:id`          | Yes  | Delete resource          |

---

## 🗄️ Database Schemas

### User
```
name       String (required)
email      String (required, unique)
password   String (hashed with bcrypt, rounds=10)
timestamps (createdAt, updatedAt)
```

### Task
```
user        ObjectId → User (required)
title       String (required, max 100)
description String (optional, max 500)
deadline    Date (optional)
status      "pending" | "completed" (default: pending)
timestamps  (createdAt, updatedAt)
```

### Resource
```
user      ObjectId → User (required)
title     String (required, max 100)
link      String (URL or /uploads/filename)
fileName  String (for uploaded files)
type      "link" | "file" (default: link)
timestamps (createdAt, updatedAt)
```

---

## ✨ Features

- **JWT Authentication** — Register, login, logout with token stored in localStorage
- **Password Security** — bcrypt hashing with salt rounds of 10
- **Protected Routes** — Both frontend (React Router guards) and backend (JWT middleware)
- **Task CRUD** — Create, read, update, delete tasks; toggle completion
- **Task Filtering** — Filter by All / Pending / Completed
- **Overdue Detection** — Tasks past deadline marked "overdue" in UI
- **Resource Manager** — Save links or upload files (up to 10MB)
- **Dashboard Stats** — Live counts and animated progress bar
- **Toast Notifications** — Success/error feedback for all actions
- **Optimistic UI Updates** — Instant feedback before server confirmation
- **File Upload** — Multer-based file upload with type validation

---

## 🏗️ Production Build

```bash
# Build the React client
cd client && npm run build

# The /build folder can be served statically
# Add this to server/index.js to serve client from Express:
# app.use(express.static(path.join(__dirname, '../client/build')));
```

---

## 🔒 Security Notes

- Change `JWT_SECRET` to a long random string in production
- Use environment variables for all secrets — never commit `.env` files
- Consider adding rate limiting (`express-rate-limit`) for auth routes in production
- Enable HTTPS in production (use a reverse proxy like nginx)
