# 🔐 Secure Login System

A full-stack authentication system built with **Express 5**, **PostgreSQL**, and **JWT (JSON Web Tokens)**. It provides user registration, login, and logout through a RESTful API, with passwords securely hashed via bcrypt and sessions managed through httpOnly cookies.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Install Dependencies](#2-install-dependencies)
  - [3. Configure Environment Variables](#3-configure-environment-variables)
  - [4. Set Up PostgreSQL](#4-set-up-postgresql)
  - [5. Start the Server](#5-start-the-server)
- [API Reference](#api-reference)
  - [Register](#post-register)
  - [Login](#post-login)
  - [Logout](#post-logout)
- [Database Schema](#database-schema)
- [Architecture](#architecture)
  - [Request Lifecycle](#request-lifecycle)
  - [Authentication Flow](#authentication-flow)
- [Error Handling](#error-handling)
- [Security Considerations](#security-considerations)
- [Frontend Test Client](#frontend-test-client)
- [Scripts](#scripts)
- [License](#license)

---

## Features

| Feature                     | Description                                                        |
| --------------------------- | ------------------------------------------------------------------ |
| **User Registration**       | Create accounts with email & password; duplicate-email prevention  |
| **User Login**              | Authenticate with email & password; receive JWT access + refresh tokens |
| **User Logout**             | Clear httpOnly cookie tokens server-side                           |
| **Password Hashing**        | bcrypt (10 salt rounds) — plaintext passwords are never stored     |
| **JWT Dual-Token Strategy** | Short-lived access token (1 day) + long-lived refresh token (7 days) |
| **httpOnly Cookies**        | Tokens are set as httpOnly cookies to mitigate XSS attacks         |
| **Input Validation**        | Email format regex, minimum password length (8 chars)              |
| **Centralized Error Handling** | Custom `ApiError` class + Express global error-handler middleware |
| **Auto Table Creation**     | The `users` table is created automatically on server startup       |
| **Test Client**             | Minimal HTML page to exercise every endpoint from the browser      |

---

## Tech Stack

| Layer        | Technology                          | Version |
| ------------ | ----------------------------------- | ------- |
| Runtime      | Node.js                             | ≥ 18    |
| Framework    | Express                             | 5.x     |
| Database     | PostgreSQL                          | ≥ 13    |
| DB Driver    | pg (node-postgres)                  | 8.x     |
| Auth Tokens  | jsonwebtoken                        | 9.x     |
| Hashing      | bcrypt                              | 6.x     |
| Env Config   | dotenv                              | 17.x    |
| CORS         | cors                                | 2.x     |
| Cookies      | cookie-parser                       | 1.x     |
| Dev Server   | nodemon                             | 3.x     |

---

## Project Structure

```
secure-login system/
├── Backend/
│   ├── .env                          # Environment variables (DO NOT commit)
│   ├── package.json                  # Dependencies & scripts
│   └── src/
│       ├── server.js                 # Entry point — boots the server
│       ├── app.js                    # Express app setup (middleware, routes)
│       ├── config/
│       │   └── db.js                 # PostgreSQL connection pool
│       ├── controllers/
│       │   └── users.controllers.js  # Route handlers (register, login, logout)
│       ├── database/
│       │   ├── createTable.js        # Auto-creates users table on startup
│       │   └── query.sql             # Reference SQL schema
│       ├── middlewares/
│       │   └── auth.middleware.js     # JWT verification middleware
│       ├── models/
│       │   └── users.model.js        # Database queries (find / insert user)
│       ├── routes/
│       │   └── users.routes.js       # Route definitions
│       └── utils/
│           ├── ApiError.js           # Custom error class + global error handler
│           ├── ApiResponse.js        # Standardized success response helper
│           └── generateToken.js      # JWT access & refresh token generators
└── Frontend/
    └── index.html                    # Minimal test client for API testing
```

---

## Prerequisites

- **Node.js** v18 or later — [Download](https://nodejs.org/)
- **PostgreSQL** v13 or later — [Download](https://www.postgresql.org/download/)
- A PostgreSQL database named `users` (or change `DB_NAME` in `.env`)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/secure-login-system.git
cd secure-login-system
```

### 2. Install Dependencies

```bash
cd Backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside `Backend/` (or edit the existing one). All values below are **required**:

```env
# ── Server ────────────────────────────────────────────
PORT=3000
ORIGIN=*

# ── PostgreSQL ────────────────────────────────────────
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_NAME=users

# ── JWT Secrets (generate your own!) ──────────────────
ACESS_TOKEN_SECRET=your_access_token_secret_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here

# ── JWT Expiry ────────────────────────────────────────
ACESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_EXPIRY=7d
```

> **⚠️ Important:** Generate unique, cryptographically random secrets for production. You can use:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### 4. Set Up PostgreSQL

Ensure PostgreSQL is running and create the database:

```sql
CREATE DATABASE users;
```

The `users` **table** is created automatically when the server starts (via `createTable.js`). No manual migration is needed.

### 5. Start the Server

**Development** (auto-restart on file changes):

```bash
npm run dev
```

**Production**:

```bash
npm run server
```

You should see:

```
Server is running on port http://localhost:3000
Database connected successfully
Database initialized successfully
```

---

## API Reference

All endpoints accept and return **JSON** (`Content-Type: application/json`).

### `POST /register`

Create a new user account.

**Request Body:**

```json
{
  "email": "alice@example.com",
  "password": "Password123!"
}
```

**Validation Rules:**
- `email` — required, must match `^[^\s@]+@[^\s@]+\.[^\s@]+$`
- `password` — required, minimum 8 characters

**Success Response — `201 Created`:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "email": "alice@example.com",
    "created_at": "2026-08-19T00:00:00.000Z"
  }
}
```

**Error Responses:**

| Status | Condition                         |
| ------ | --------------------------------- |
| `400`  | Missing email or password         |
| `400`  | Invalid email format              |
| `400`  | Password shorter than 8 characters|
| `409`  | Email already registered          |

---

### `POST /login`

Authenticate and receive JWT tokens.

**Request Body:**

```json
{
  "email": "alice@example.com",
  "password": "Password123!"
}
```

**Success Response — `200 OK`:**

```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "email": "alice@example.com",
    "created_at": "2026-08-19T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Cookies Set:**

| Cookie          | Value           | httpOnly | Max-Age |
| --------------- | --------------- | -------- | ------- |
| `accessToken`   | JWT access token  | ✅       | 1 day   |
| `refreshToken`  | JWT refresh token | ✅       | 7 days  |

**Error Responses:**

| Status | Condition                        |
| ------ | -------------------------------- |
| `400`  | Missing email or password        |
| `401`  | Invalid email or password        |

---

### `POST /logout`

Log out the current user. **Requires authentication.**

**Headers:**

```
Authorization: Bearer <accessToken>
```

**Success Response — `200 OK`:**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Side Effect:** Clears `accessToken` and `refreshToken` cookies.

**Error Responses:**

| Status | Condition                |
| ------ | ------------------------ |
| `401`  | Access token is missing  |
| `401`  | Access token has expired |
| `401`  | Invalid access token     |

---

## Database Schema

The `users` table is auto-created on startup. Schema definition:

```sql
CREATE TABLE IF NOT EXISTS users (
    email       VARCHAR(255)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,
    created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);
```

| Column       | Type           | Constraints              | Description                    |
| ------------ | -------------- | ------------------------ | ------------------------------ |
| `email`      | `VARCHAR(255)` | `NOT NULL`, `UNIQUE`     | User's email address (PK-like) |
| `password`   | `VARCHAR(255)` | `NOT NULL`               | bcrypt-hashed password         |
| `created_at` | `TIMESTAMP`    | `DEFAULT CURRENT_TIMESTAMP` | Account creation timestamp  |

> **Note:** The reference file `query.sql` includes an `id SERIAL PRIMARY KEY` column that is not present in the runtime `createTable.js`. If you need a numeric primary key, update `createTable.js` to match `query.sql`.

---

## Architecture

### Request Lifecycle

```
Client Request
      │
      ▼
┌─────────────┐
│   Express    │  ← CORS, JSON parser, cookie-parser
│  Middleware  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Router     │  ← /register, /login, /logout
│  (routes/)   │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌──────────────┐
│  Auth Guard  │────▶│  Controller  │
│ (middleware) │     │ (controllers/)│
└─────────────┘     └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │    Model     │  ← SQL queries via pg Pool
                    │  (models/)   │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  PostgreSQL  │
                    └──────────────┘
```

### Authentication Flow

```
┌──────────────────────── REGISTER ────────────────────────┐
│                                                          │
│  Client ──POST /register──▶ Validate input               │
│                               │                          │
│                        Check duplicate email              │
│                               │                          │
│                        Hash password (bcrypt)             │
│                               │                          │
│                        INSERT into DB                    │
│                               │                          │
│  Client ◀── 201 + user data ──┘                          │
└──────────────────────────────────────────────────────────┘

┌──────────────────────── LOGIN ───────────────────────────┐
│                                                          │
│  Client ──POST /login──▶ Validate input                   │
│                               │                          │
│                        Find user by email                 │
│                               │                          │
│                        Compare password (bcrypt)          │
│                               │                          │
│                        Generate accessToken (JWT, 1d)     │
│                        Generate refreshToken (JWT, 7d)    │
│                               │                          │
│                        Set httpOnly cookies               │
│                               │                          │
│  Client ◀── 200 + user + token ──┘                       │
└──────────────────────────────────────────────────────────┘

┌──────────────────────── LOGOUT ──────────────────────────┐
│                                                          │
│  Client ──POST /logout──▶ verifyToken middleware          │
│         (Bearer token)        │                          │
│                        Decode & validate JWT              │
│                               │                          │
│                        Clear accessToken cookie           │
│                        Clear refreshToken cookie          │
│                               │                          │
│  Client ◀── 200 "Logged out" ─┘                          │
└──────────────────────────────────────────────────────────┘
```

---

## Error Handling

The project uses a centralized error-handling pattern:

### `ApiError` Class

A custom error class that carries an HTTP status code, a message, and optional field-level errors:

```javascript
throw new ApiError(400, "Email and password are required");
throw new ApiError(409, "Email is already registered");
```

### Global Error Handler

Registered as the **last** middleware in `app.js`. It catches all errors forwarded via `next(error)`:

- **Known `ApiError`** → Returns the exact status code and message.
- **Unknown errors** → Returns `500 Internal Server Error` and logs the real error to the console.

**Error Response Format:**

```json
{
  "success": false,
  "message": "Error description here",
  "errors": []
}
```

---

## Security Considerations

| Concern                | Implementation                                                                 |
| ---------------------- | ------------------------------------------------------------------------------ |
| **Password Storage**   | bcrypt hash with 10 salt rounds — plaintext passwords are never stored or logged |
| **Token Storage**      | httpOnly cookies — inaccessible to client-side JavaScript (XSS mitigation)     |
| **CORS**               | Configurable via `ORIGIN` env var; set to specific domains in production       |
| **Input Validation**   | Email regex + password length check before any DB operation                    |
| **Error Leakage**      | Generic 500 messages for unexpected errors; detailed errors only for known cases |
| **Password in Response** | Password hash is explicitly stripped from all API responses                  |

### Production Hardening Checklist

- [ ] Set `secure: true` on cookies (requires HTTPS)
- [ ] Set `sameSite: 'strict'` or `'lax'` on cookies
- [ ] Restrict `ORIGIN` to your actual frontend domain
- [ ] Use strong, unique secrets for `ACESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`
- [ ] Add rate limiting (e.g., `express-rate-limit`) to prevent brute-force attacks
- [ ] Add HTTPS (TLS) termination
- [ ] Add a refresh token rotation endpoint
- [ ] Add `helmet` middleware for security headers
- [ ] Store refresh tokens in the database for revocation support

---

## Frontend Test Client

A minimal HTML test page is located at [`Frontend/index.html`](Frontend/index.html). It provides:

- **Register / Login / Logout** forms
- **Quick-fill buttons** for test credentials
- **Bearer token** auto-fill on login
- **Response viewer** for raw JSON output

To use it:

1. Start the backend server.
2. Open `Frontend/index.html` in a browser.
3. Select **"Custom REST backend"** mode.
4. Set the Base URL to `http://localhost:3000`.
5. Check **"Backend uses cookie sessions"** if you want cookie-based auth.

> The test client also supports a **Mock mode** (no backend needed) and an **Appwrite mode** for alternative backend configurations.

---

## Scripts

| Command            | Description                                      |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Start with **nodemon** (auto-restart on changes) |
| `npm run server`   | Start with **node** (production)                 |
| `npm test`         | Placeholder — no tests configured yet            |

---

## License

ISC

---

<p align="center">
  Built with ❤️ using Node.js, Express, and PostgreSQL
</p>
