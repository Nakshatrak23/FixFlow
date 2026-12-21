# FixFlow - Bug Tracking & Project Management Platform

FixFlow is a full-stack MERN application that helps development teams manage projects, report and assign bugs, track issue lifecycles, collaborate through comments, and monitor progress using an interactive dashboard.

## Screenshots

### Login
![FixFlow Login](docs/screenshots/login-page.png)

### Dashboard
![FixFlow Dashboard](docs/screenshots/dashboard.png)

### Kanban Board
![FixFlow Kanban Board](docs/screenshots/kanban-board.png)

### Bug Details
![FixFlow Bug Details](docs/screenshots/bug-details.png)

## Features

### Authentication & Authorization
- User registration and login.
- JWT authentication with access and refresh tokens.
- HTTP-only authentication cookies.
- Role-Based Access Control (RBAC).
- Three roles: Admin, Developer, and Reporter.
- Protected API routes and account status validation.

### Project Management
- Create and manage projects.
- Project membership validation.
- Project-specific developer listing.
- Project-level access control.

### Bug Tracking
- Create, view, and update bugs.
- Assign bugs to developers.
- Four priority levels: Low, Medium, High, and Critical.
- Search and filter by status and priority.
- Server-side pagination.
- Role-based bug update permissions.

### Bug Lifecycle Management

Bugs follow a controlled workflow:

`Open → In Progress → In Review → Resolved → Closed`

Bugs can also be reopened when necessary. The backend validates permitted status transitions.

### Kanban Board
- Interactive drag-and-drop Kanban board.
- Six workflow columns.
- Status updates through drag-and-drop.
- Backend validation of status transitions.

### Dashboard & Analytics
- Total bug count.
- Status-wise bug statistics.
- Priority distribution.
- Interactive charts using Recharts.

### Collaboration & Activity Tracking
- Add and view bug comments.
- Persistent comment history.
- Automatic activity logging.
- Track bug creation, updates, status changes, and comments.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| Data Fetching | TanStack Query, Axios |
| Drag and Drop | dnd-kit |
| Charts | Recharts |
| Validation | Zod |
| Testing | Vitest, Supertest |
| Version Control | Git, GitHub |

## Project Structure

```text
FixFlow/
├── client/
│   └── src/
│       ├── components/
│       ├── services/
│       ├── App.tsx
│       └── main.tsx
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   └── tests/
├── docs/
│   └── screenshots/
├── .env.example
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Nakshatrak23/FixFlow.git
cd FixFlow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
```

Replace the placeholder values with your own MongoDB connection string and strong, unique JWT secrets.

**Never commit your `.env` file or expose your secret values.**

### 4. Start the backend

```bash
npm run dev -w server
```

Backend runs at:

`http://localhost:5000`

### 5. Start the frontend

Open another terminal from the project root:

```bash
npm run dev -w client
```

Open the local frontend URL displayed by Vite, usually:

`http://localhost:5173`

## Testing

Run backend tests:

```bash
npm test -w server
```

Run backend TypeScript checks:

```bash
npm run typecheck -w server
```

Build the backend:

```bash
npm run build -w server
```

Build the frontend:

```bash
npm run build -w client
```

## Security

- Password hashing with bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Role-based authorization.
- Project membership and bug assignment checks.
- Login and registration rate limiting.
- Server-side validation using Zod.
- Automated authentication and authorization regression tests.

## Repository

GitHub: https://github.com/Nakshatrak23/FixFlow

---

**FixFlow** – Streamlining bug tracking and team collaboration.