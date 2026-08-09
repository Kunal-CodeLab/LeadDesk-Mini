# LeadDesk Mini
> Full-Stack Lead Capture & Management System built for the Digital Heroes Internship Qualification Task (Role 04 - Full Stack Development).

---

## Table of Contents
- [What Was Built](#what-was-built)
- [Challenges & Problems Faced](#challenges--problems-faced)
- [How Problems Were Solved](#how-problems-were-solved)
- [Live Demo & Submission Links](#live-demo--submission-links)
- [Admin Test Credentials](#admin-test-credentials)
- [Tech Stack & Architecture](#tech-stack--architecture)
- [Data Model](#data-model)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
- [Local Setup](#local-setup)

---

## What Was Built

LeadDesk Mini is a full-stack lead capture and management system built for the Digital Heroes Qualification Task. It features a public-facing glassmorphism landing page with interactive lead submission forms, paired with a secure protected Admin Dashboard for real-time lead management, search, and status tracking.

### Key Components:
- **Public Lead Capture Page**: High-converting responsive landing page with client-side input validation and instant AJAX submission.
- **Protected Admin Dashboard**: JWT-authenticated admin console to search, filter (`?status=`), and update lead statuses (`New`, `Contacted`, `Closed`).
- **RESTful API Backend**: Lightweight Node.js/Express service utilizing HTTP-Only Cookie authentication and JSON file persistence (`db.js`).

---

## Challenges & Problems Faced

1. **Serverless JSON Data Persistence on Vercel**: Vercel serverless environments have ephemeral read-only file systems, causing traditional local `fs.writeFile` operations on `db.json` to fail or lose state across function invocations.
2. **XSS & CSRF Security Risks in Auth Flow**: Storing JWT tokens in `localStorage` exposes tokens to cross-site scripting (XSS) attacks during admin lead management operations.
3. **Data Integrity & Invalid Payload Submissions**: Processing public lead submissions without dual-layer checks leads to malformed entries and database pollution.

---

## How Problems Were Solved

1. **Vercel Serverless File Handling**: Implemented a fallback database abstraction layer in `db.js` using `/tmp` directory persistence for Vercel execution while supporting local JSON storage for development.
2. **HTTP-Only Cookie-Based Auth**: Configured JWT tokens to be delivered strictly inside `SameSite=Lax`, `HttpOnly`, and `Secure` cookies (`leaddesk_token`), mitigating XSS token theft.
3. **Dual-Layer Validation Engine**: Enforced client-side input checks paired with server-side Express middleware validation to sanitize and reject invalid lead payloads before persistence.

---

## Live Demo & Submission Links

- **Landing Page**: `https://leaddesk-mini.vercel.app` *(or your deployed Vercel URL)*
- **Admin Dashboard**: `https://leaddesk-mini.vercel.app/admin`
- **GitHub Repository**: `https://github.com/yourusername/LeadDesk-Mini`
- **Mandatory Footer Credit**: Displays `"Built for Digital Heroes Training Task"` linked to [digitalheroesco.com](https://digitalheroesco.com).

---

## Admin Test Credentials

| Field | Value |
| :--- | :--- |
| **Email** | `admin@digitalheroes.com` |
| **Password** | `AdminPass123!` |

---

## Tech Stack & Architecture

- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism design), JavaScript (ES6+ Fetch API)
- **Backend**: Node.js, Express.js
- **Authentication**: JWT, HTTP-Only Cookies, bcryptjs password hashing
- **Database**: Persistent JSON file store (`db.js`)
- **Validation**: Dual-layer client-side & server-side validation
- **Deployment**: Vercel Serverless (`vercel.json`)

---

## Data Model

### `leads` schema
```json
{
  "id": "lead-1721832000000",
  "name": "Sophia Martinez",
  "email": "sophia@luxedeco.com",
  "budget": "$5,000 - $10,000",
  "message": "Looking for a complete Shopify redesign with custom Liquid sections.",
  "status": "New",
  "created_at": "2026-07-24T10:00:00.000Z"
}
```

### `admin` schema
```json
{
  "id": "admin-1",
  "email": "admin@digitalheroes.com",
  "passwordHash": "$2a$10$vWd0N1xvhC/uXwW8PZ5W8.rWbVwP.f3pG1g5/jX8K2/88L6O8K.6K",
  "name": "Digital Heroes Admin"
}
```

---

## Authentication

1. Passwords are hashed using `bcryptjs` (salt rounds = 10).
2. Upon login (`/api/auth/login`), the server issues a signed JWT token stored in an **HTTP-only cookie** (`leaddesk_token`).
3. Admin endpoints (`/api/leads`) verify the token before serving or updating lead records.

---

## API Endpoints

- `POST /api/leads` - Public form submission
- `POST /api/auth/login` - Admin authentication
- `POST /api/auth/logout` - Admin logout
- `GET /api/leads` - Protected lead list (supports `?search=` and `?status=`)
- `PATCH /api/leads/:id` - Protected lead status update (`New`, `Contacted`, `Closed`)

---

## Local Setup

```bash
git clone https://github.com/yourusername/LeadDesk-Mini.git
cd LeadDesk-Mini
npm install
npm run dev
```

Server runs at `http://localhost:3000`.
