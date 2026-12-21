# FixFlow – Bug Tracking & Project Management Platform

FixFlow is a full-stack MERN application designed to help development teams manage projects, report bugs, assign tasks, track issue lifecycles, and monitor project progress through an interactive dashboard.

## Features

### Authentication & Authorization
- User registration and login.
- JWT-based authentication with access and refresh tokens.
- Secure HTTP-only authentication cookies.
- Role-Based Access Control (RBAC).
- Three user roles: Admin, Developer, and Reporter.
- Protected API routes.

### Project Management
- Create and manage projects.
- Project membership management.
- Project-specific developer listing.
- Project access validation.

### Bug Tracking
- Create, view, and update bugs.
- Assign bugs to developers.
- Set bug priorities: Low, Medium, High, and Critical.
- Search and filter bugs by status and priority.
- Server-side pagination.
- Role-based bug update permissions.

### Bug Lifecycle Management

Bugs follow a controlled workflow:

`Open → In Progress → In Review → Resolved → Closed`

Bugs can also be reopened when necessary.

### Kanban Board
- Interactive drag-and-drop Kanban board.
- Six workflow columns.
- Status updates through drag-and-drop.
- Backend validation of allowed status transitions.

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
| Code Management | Git, GitHub |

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
├── .env.example
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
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

Create a `.env` file in the project root using `.env.example` as a