# LeadDesk Mini
> Full-Stack Lead Capture & Management System built for the Digital Heroes Internship Qualification Task (Role 04 - Full Stack Development).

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
