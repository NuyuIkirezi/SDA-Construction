# SDA Construction Management System

A full-stack construction project management platform that centralizes project tracking, budget management, expense recording, and materials inventory into a single role-secured web application.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Database Setup](#1-database-setup)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Frontend Setup](#3-frontend-setup)
- [Environment Configuration](#environment-configuration)
- [Default User Accounts](#default-user-accounts)
- [API Reference](#api-reference)
- [Architecture & Design Pattern](#architecture--design-pattern)
- [Security Model](#security-model)
- [Module Breakdown](#module-breakdown)
- [Frontend Structure](#frontend-structure)
- [Database Schema](#database-schema)
- [Coding Standards](#coding-standards)
- [Known Limitations](#known-limitations)

---

## Overview

SDA Construction Management System is a vertical-slice prototype that covers the full lifecycle of a construction project — from creation and budget allocation through expense tracking and materials inventory — with role-based access control enforced at both the API and UI levels.

**Core capabilities:**
- JWT-secured authentication with 4 distinct user roles
- Full CRUD for projects, budgets, expenses, and materials
- Real-time dashboard with live stats aggregated from all modules
- Budget utilization tracking with automatic overspend warnings
- Low-stock material alerts
- Analytics charts built from live backend data
- Versioned database schema managed by Flyway

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 21 | Runtime |
| Spring Boot | 3.3.5 | Application framework |
| Spring Security | 6.x | Authentication & authorization |
| Spring Data JPA | 3.x | ORM / database access |
| JJWT | 0.12.6 | JWT token generation & validation |
| PostgreSQL | 18 | Primary database |
| Flyway | 10.x | Database migrations |
| Lombok | Latest | Boilerplate reduction |
| SpringDoc OpenAPI | 2.6.0 | Swagger UI / API docs |
| Maven | 3.x | Build tool |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.3.1 | UI framework |
| TypeScript | 5.8.3 | Type safety |
| Vite | 6.3.5 | Build tool & dev server |
| Tailwind CSS | 4.1.12 | Utility-first styling |
| shadcn/ui + Radix UI | Latest | Accessible component library |
| React Router | 7.13.0 | Client-side routing |
| Axios | 1.16.0 | HTTP client with interceptors |
| Recharts | 2.15.2 | Data visualization charts |
| React Toastify | 11.1.0 | Toast notifications |

---

## Project Structure

```
SDA-Construction/
├── backend/                          # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/auca/backend/
│   │   │   │   ├── auth/             # JWT filter, service, controller, DTOs
│   │   │   │   ├── budget/           # Budget entity, repo, service, controller
│   │   │   │   ├── common/           # ApiResponse wrapper, GlobalExceptionHandler
│   │   │   │   ├── config/           # SecurityConfig, UserDetailsConfig
│   │   │   │   ├── expense/          # Expense entity, repo, service, controller
│   │   │   │   ├── material/         # Material entity, repo, service, controller
│   │   │   │   ├── project/          # Project entity, repo, service, controller
│   │   │   │   ├── user/             # User entity, Role enum, UserRepository
│   │   │   │   └── BackendApplication.java
│   │   │   └── resources/
│   │   │       ├── db/migration/     # Flyway SQL migration scripts
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
│
├── frontend/                         # React + Vite application
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/                  # Axios API service modules
│   │   │   │   ├── axiosInstance.ts  # Base axios config + interceptors
│   │   │   │   ├── authApi.ts
│   │   │   │   ├── projectsApi.ts
│   │   │   │   ├── budgetsApi.ts
│   │   │   │   ├── expensesApi.ts
│   │   │   │   └── materialsApi.ts
│   │   │   ├── components/           # Reusable UI components (shadcn/ui)
│   │   │   ├── context/
│   │   │   │   └── AuthContext.tsx   # Auth state + JWT persistence
│   │   │   ├── layouts/
│   │   │   │   └── DashboardLayout.tsx
│   │   │   ├── pages/                # Route-level page components
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── Projects.tsx
│   │   │   │   ├── Budget.tsx
│   │   │   │   ├── Expenses.tsx
│   │   │   │   ├── Materials.tsx
│   │   │   │   ├── Reports.tsx
│   │   │   │   └── LoginPage.tsx
│   │   │   ├── utils/
│   │   │   │   └── format.ts         # formatCurrency utility (K/M/B)
│   │   │   ├── App.tsx
│   │   │   └── routes.tsx
│   │   ├── styles/                   # Tailwind + CSS variables / theme
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md                         # This file
```

---

## Prerequisites

Make sure the following are installed before proceeding:

- **Java 21** — [Download](https://adoptium.net/)
- **Maven 3.9+** — bundled via `mvnw` wrapper, no separate install needed
- **Node.js 20+** — [Download](https://nodejs.org/)
- **npm 10+** — comes with Node.js
- **PostgreSQL 13+** — [Download](https://www.postgresql.org/download/)

Verify your installations:
```bash
java -version        # should show 21.x
node -v              # should show 20.x or higher
npm -v               # should show 10.x or higher
psql --version       # should show 13.x or higher
```

---

## Getting Started

### 1. Database Setup

Open your PostgreSQL client (psql, pgAdmin, or DBeaver) and run:

```sql
CREATE DATABASE sda_construction;
```

That is all. Flyway will automatically create all tables and seed the default users when the backend starts for the first time.

---

### 2. Backend Setup

```bash
cd backend
```

Open `src/main/resources/application.properties` and update the database credentials to match your local PostgreSQL setup:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/sda_construction
spring.datasource.username=postgres
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

Start the backend:

```bash
# On Linux / macOS
./mvnw spring-boot:run

# On Windows
mvnw.cmd spring-boot:run
```

The backend starts on **http://localhost:8081**

On first startup you will see Flyway output like:
```
Flyway Community Edition ... by Redgate
Database: jdbc:postgresql://localhost:5432/sda_construction
Successfully validated 1 migration
Migrating schema "public" to version "1 - init schema"
Successfully applied 1 migration
```

This confirms all tables were created and the 4 seed users were inserted.

**Swagger UI** (interactive API docs) is available at:
```
http://localhost:8081/swagger-ui.html
```

---

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:5173**

Open your browser and navigate to `http://localhost:5173`. You will be redirected to the login page.

---

## Environment Configuration

### Backend — `application.properties`

```properties
# Server
server.port=8081

# PostgreSQL — update these to match your local setup
spring.datasource.url=jdbc:postgresql://localhost:5432/sda_construction
spring.datasource.username=postgres
spring.datasource.password=YOUR_PASSWORD

# JPA — 'validate' means Flyway owns the schema, Hibernate only validates it
spring.jpa.hibernate.ddl-auto=validate

# Flyway migrations location
spring.flyway.locations=classpath:db/migration

# JWT — 256-bit Base64 secret, 24h expiry
app.jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
app.jwt.expiration-ms=86400000

# CORS — must match your frontend dev server URL
app.cors.allowed-origins=http://localhost:5173
```

> **Security note:** Never commit real credentials to version control. Use environment variables or a `.env` file in production.

### Frontend — `src/app/api/axiosInstance.ts`

The base URL is configured here:
```typescript
const api = axios.create({
  baseURL: 'http://localhost:8081/api',
});
```

Update this if your backend runs on a different port or host.

---

## Default User Accounts

All seeded demo accounts use the password: **`password123`**

| Name | Email | Role | Access |
|---|---|---|---|
| Admin User | admin@sda.com | ADMIN | Full access to all modules |
| John Engineer | engineer@sda.com | ENGINEER | Projects, Materials |
| Sarah Accountant | accountant@sda.com | ACCOUNTANT | Budgets, Expenses |
| Mike Leader | leader@sda.com | LEADER | All modules (read + manage) |
| Grace Site Admin | grace.admin@sda.com | ADMIN | Full access to all modules |
| David Site Engineer | david.engineer@sda.com | ENGINEER | Projects, Materials |
| Linda Finance Lead | linda.finance@sda.com | ACCOUNTANT | Budgets, Expenses |
| Peter Project Leader | peter.leader@sda.com | LEADER | All modules (read + manage) |

Flyway also seeds demo operating data so the dashboard, reports, budget alerts, expenses, and inventory screens have realistic content immediately:

| Data Set | Count |
|---|---:|
| Users | 8 |
| Projects | 6 |
| Budgets | 6 |
| Expenses | 21 |
| Materials | 15 |

---

## API Reference

All endpoints return a consistent response envelope:

```json
{
  "success": true,
  "message": "Success",
  "data": { }
}
```

### Authentication — `/api/auth`

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/api/auth/login` | No | Login and receive JWT token |
| POST | `/api/auth/register` | No | Register a new user |

**Login request body:**
```json
{
  "email": "admin@sda.com",
  "password": "password123"
}
```

**Login response:**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "name": "Admin User",
    "email": "admin@sda.com",
    "role": "ADMIN"
  }
}
```

---

### Projects — `/api/projects`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/projects` | All authenticated | List all projects |
| GET | `/api/projects/{id}` | All authenticated | Get project by ID |
| POST | `/api/projects` | All authenticated | Create a new project |
| PUT | `/api/projects/{id}` | All authenticated | Update a project |
| DELETE | `/api/projects/{id}` | All authenticated | Delete a project |

**Create/Update request body:**
```json
{
  "name": "Highway Construction Phase 2",
  "description": "Extension of Highway 45",
  "location": "Northern District",
  "status": "IN_PROGRESS",
  "startDate": "2026-01-15",
  "endDate": "2026-06-30",
  "progress": 75
}
```

**Project status values:** `PLANNING` | `IN_PROGRESS` | `ON_HOLD` | `COMPLETED` | `CANCELLED`

---

### Budgets — `/api/budgets`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/budgets` | ADMIN, ACCOUNTANT, LEADER | List all budgets |
| GET | `/api/budgets/project/{projectId}` | ADMIN, ACCOUNTANT, LEADER | Get budget for a project |
| POST | `/api/budgets` | ADMIN, ACCOUNTANT, LEADER | Create a budget for a project |
| PATCH | `/api/budgets/project/{projectId}/allocated?amount=500000` | ADMIN, ACCOUNTANT, LEADER | Update allocated amount |

**Create request body:**
```json
{
  "projectId": 1,
  "allocated": 450000.00
}
```

---

### Expenses — `/api/expenses`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/expenses` | ADMIN, ACCOUNTANT, LEADER | List all expenses |
| GET | `/api/expenses/project/{projectId}` | ADMIN, ACCOUNTANT, LEADER | Expenses for a project |
| POST | `/api/expenses` | ADMIN, ACCOUNTANT, LEADER | Record a new expense |
| PATCH | `/api/expenses/{id}/status?status=APPROVED` | ADMIN, ACCOUNTANT, LEADER | Approve or reject expense |
| DELETE | `/api/expenses/{id}` | ADMIN, ACCOUNTANT, LEADER | Delete an expense |

**Create request body:**
```json
{
  "projectId": 1,
  "category": "Materials",
  "description": "Cement and aggregates delivery",
  "amount": 45000.00,
  "date": "2026-04-15"
}
```

**Expense status values:** `PENDING` | `APPROVED` | `REJECTED`

> When an expense is approved, the corresponding project budget's `spent` field is automatically incremented.

---

### Materials — `/api/materials`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/materials` | ADMIN, ENGINEER, LEADER | List all materials |
| GET | `/api/materials/low-stock` | ADMIN, ENGINEER, LEADER | Materials at or below minimum stock |
| GET | `/api/materials/{id}` | ADMIN, ENGINEER, LEADER | Get material by ID |
| POST | `/api/materials` | ADMIN, ENGINEER, LEADER | Add a new material |
| PUT | `/api/materials/{id}` | ADMIN, ENGINEER, LEADER | Update a material |
| DELETE | `/api/materials/{id}` | ADMIN, ENGINEER, LEADER | Delete a material |

**Create/Update request body:**
```json
{
  "name": "Cement (Portland)",
  "category": "Building Materials",
  "quantity": 450,
  "unit": "Bags",
  "unitPrice": 12.50,
  "minimumStock": 200,
  "supplier": "BuildCo Supplies"
}
```

---

## Architecture & Design Pattern

### Layered Architecture (n-Tier Pattern)

The entire application is structured around the **Layered Architecture** design pattern. Each layer has a single responsibility and only communicates with the layer directly below it, making the codebase modular, testable, and easy to extend.

```
┌─────────────────────────────────────────┐
│           PRESENTATION LAYER            │
│   React Pages + DashboardLayout         │  ← renders UI, calls API layer
├─────────────────────────────────────────┤
│             API / CONTEXT LAYER         │
│   axiosInstance + API modules +         │  ← HTTP calls, state management
│   AuthContext                           │
├─────────────────────────────────────────┤  ══ HTTP boundary ══
│           CONTROLLER LAYER              │
│   ProjectController, AuthController,    │  ← handles HTTP, delegates to service
│   BudgetController, etc.               │
├─────────────────────────────────────────┤
│            SERVICE LAYER                │
│   ProjectService, AuthService,          │  ← business logic only
│   BudgetService, ExpenseService, etc.  │
├─────────────────────────────────────────┤
│           REPOSITORY LAYER              │
│   ProjectRepository, UserRepository,   │  ← data access only
│   MaterialRepository, etc.             │
├─────────────────────────────────────────┤
│             DOMAIN LAYER                │
│   Project, User, Budget, Expense,       │  ← pure data model / JPA entities
│   Material entities                    │
├─────────────────────────────────────────┤
│              DATABASE                   │
│   PostgreSQL — schema managed by        │
│   Flyway migrations                    │
└─────────────────────────────────────────┘
```

**Why this pattern was chosen:**
- Each layer can be tested independently — services can be unit tested without a running database
- Controllers stay thin — they never contain `if` statements for business rules
- Swapping the database (e.g. PostgreSQL → MySQL) only requires changes in the repository layer
- The frontend API layer mirrors this — pages never construct raw HTTP requests directly

---

## Security Model

Authentication and authorization are enforced at multiple levels:

### JWT Flow
```
1. User submits email + password to POST /api/auth/login
2. Spring Security authenticates via DaoAuthenticationProvider
3. On success, JwtService generates a signed HS256 token (24h expiry)
4. Frontend stores token in localStorage
5. Every subsequent request includes: Authorization: Bearer <token>
6. JwtAuthFilter intercepts, validates token, sets SecurityContext
7. On 401, Axios interceptor clears localStorage and redirects to /login
```

### Role-Based Access Control

| Endpoint Group | ADMIN | ENGINEER | ACCOUNTANT | LEADER |
|---|---|---|---|---|
| `/api/auth/**` | ✓ | ✓ | ✓ | ✓ |
| `/api/projects/**` | ✓ | ✓ | ✓ | ✓ |
| `/api/budgets/**` | ✓ | ✗ | ✓ | ✓ |
| `/api/expenses/**` | ✓ | ✗ | ✓ | ✓ |
| `/api/materials/**` | ✓ | ✓ | ✗ | ✓ |

### Password Security
All passwords are hashed using **BCrypt** with a cost factor of 10. Plain text passwords are never stored or logged.

---

## Module Breakdown

### Dashboard
- Aggregates live data from all four modules in parallel using `Promise.all`
- Displays active project count, total budget, total expenses, and materials stock
- Shows dynamic alerts for low-stock materials and projects exceeding 90% budget utilization
- Budget overview progress bar reflects real allocated vs spent figures

### Projects
- Full CRUD with status tracking (`PLANNING` → `IN_PROGRESS` → `COMPLETED`)
- Progress percentage tracked per project (0–100%)
- Search/filter by name and description
- Status displayed with color-coded badges

### Budget
- One budget per project (enforced at both application and database level)
- Summary cards show total allocated, total spent, total remaining, and overall utilization
- Per-project breakdown with progress bars
- Warning displayed when utilization exceeds 90%
- Approving an expense automatically increments the project's `spent` amount

### Expenses
- Expenses start in `PENDING` status and can be `APPROVED` or `REJECTED`
- Filter by category and status
- Approval records the approving user's email
- Summary card shows total filtered expense value

### Materials
- Tracks quantity, unit price, minimum stock threshold, and supplier
- `totalValue` computed server-side as `quantity × unitPrice`
- `lowStock` flag set when `quantity <= minimumStock`
- Low-stock alert banner appears automatically when any item is below threshold
- Summary card shows total inventory value across all materials

### Reports
- All charts built from live backend data — no hardcoded values
- Bar chart: allocated vs spent vs remaining per project
- Pie chart: expense breakdown by category
- Bar chart: monthly expense trend derived from expense dates
- Summary statistics: active/completed project counts, utilization %, materials count

---

## Frontend Structure

### Routing
```typescript
// routes.tsx
/login          → LoginPage       (public)
/               → Dashboard       (protected)
/projects       → Projects        (protected)
/budget         → Budget          (protected)
/expenses       → Expenses        (protected)
/materials      → Materials       (protected)
/reports        → Reports         (protected)
```

All protected routes are wrapped in `DashboardLayout`, which redirects unauthenticated users to `/login`.

### API Layer Pattern
Every module has a dedicated API file that exports a plain object of typed async functions:

```typescript
// All API calls follow this pattern
export const projectsApi = {
  getAll:  ()                        => api.get('/projects'),
  getById: (id: number)              => api.get(`/projects/${id}`),
  create:  (data: ProjectRequest)    => api.post('/projects', data),
  update:  (id: number, data: ...)   => api.put(`/projects/${id}`, data),
  delete:  (id: number)              => api.delete(`/projects/${id}`),
};
```

### Currency Formatting
All monetary values are formatted using the shared `formatCurrency` utility:

| Value | Output |
|---|---|
| 500 | $500 |
| 45000 | $45K |
| 450000 | $450K |
| 2400000 | $2.4M |
| 1500000000 | $1.5B |

---

## Database Schema

```sql
users
  id          BIGSERIAL PRIMARY KEY
  name        VARCHAR(100) NOT NULL
  email       VARCHAR(150) NOT NULL UNIQUE
  password    VARCHAR(255) NOT NULL          -- BCrypt hash
  role        VARCHAR(20)  NOT NULL          -- ADMIN | ENGINEER | ACCOUNTANT | LEADER

projects
  id          BIGSERIAL PRIMARY KEY
  name        VARCHAR(200) NOT NULL
  description TEXT
  location    VARCHAR(200)
  status      VARCHAR(20)  NOT NULL          -- PLANNING | IN_PROGRESS | ON_HOLD | COMPLETED | CANCELLED
  start_date  DATE
  end_date    DATE
  progress    INT          NOT NULL DEFAULT 0

budgets
  id          BIGSERIAL PRIMARY KEY
  project_id  BIGINT NOT NULL UNIQUE         -- one budget per project
              REFERENCES projects(id) ON DELETE CASCADE
  allocated   NUMERIC(15, 2) NOT NULL
  spent       NUMERIC(15, 2) NOT NULL DEFAULT 0

expenses
  id          BIGSERIAL PRIMARY KEY
  project_id  BIGINT NOT NULL
              REFERENCES projects(id) ON DELETE CASCADE
  category    VARCHAR(50)  NOT NULL
  description VARCHAR(255) NOT NULL
  amount      NUMERIC(15, 2) NOT NULL
  date        DATE         NOT NULL
  approved_by VARCHAR(150)
  status      VARCHAR(20)  NOT NULL DEFAULT 'PENDING'

materials
  id            BIGSERIAL PRIMARY KEY
  name          VARCHAR(150) NOT NULL
  category      VARCHAR(100) NOT NULL
  quantity      INT          NOT NULL DEFAULT 0
  unit          VARCHAR(30)  NOT NULL
  unit_price    NUMERIC(15, 2) NOT NULL
  minimum_stock INT          NOT NULL DEFAULT 0
  supplier      VARCHAR(150)
```

**Key constraints:**
- `budgets.project_id` is `UNIQUE` — one budget per project enforced at DB level
- `ON DELETE CASCADE` on budgets and expenses — deleting a project removes all related records
- `NUMERIC(15, 2)` for all monetary columns — avoids floating point precision errors

---

## Coding Standards

This project follows:
- **[Google Java Style Guide](https://google.github.io/styleguide/javaguide.html)** for all backend Java code
- **[Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)** for all frontend TypeScript code

Key practices applied:
- `UpperCamelCase` for classes, `lowerCamelCase` for methods and variables, `UPPER_SNAKE_CASE` for constants
- Constructor injection via `@RequiredArgsConstructor` — never field injection with `@Autowired`
- DTOs as Java Records — immutable, concise, no boilerplate
- `@Valid` on all controller request bodies — validation errors handled centrally by `GlobalExceptionHandler`
- No business logic in controllers, no HTTP concerns in services
- All TypeScript interfaces explicitly typed — no `any`
- Async/await with try/catch on every API call — errors always surfaced to the user via toast

---

## Known Limitations

The following are known gaps in the current prototype that would be addressed before production:

| Limitation | Description |
|---|---|
| No pagination | All list endpoints return full datasets. Large datasets need `Pageable` support. |
| No refresh tokens | JWT expires after 24 hours with no silent renewal. User must re-login. |
| No audit timestamps | Entities do not have `createdAt` / `updatedAt` fields yet. |
| No real report export | PDF/Excel/CSV export buttons show a toast notification only. |
| No email notifications | Budget and low-stock alerts are UI-only. No email dispatch. |
| Single environment | Only a `default` Spring profile is configured. No `prod` profile. |
| No input sanitization | Frontend forms do not sanitize inputs beyond HTML `required` attributes. |
| Secrets in properties file | JWT secret and DB password are in `application.properties`. Should use environment variables in production. |

---

## Running Tests

```bash
# Backend tests (uses H2 in-memory DB — no PostgreSQL required)
cd backend
mvnw.cmd test        # Windows
./mvnw test          # Linux / macOS
```

---

## License

This project was developed as an academic prototype for the Software Development and Architecture course at AUCA.
