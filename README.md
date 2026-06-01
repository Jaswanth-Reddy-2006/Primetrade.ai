# Primetrade.ai Backend Developer (Intern) Assignment
## Task Management Monorepo Console (Premium Neo-Brutalist Engineering)

This repository contains a full-stack, secure, production-ready workspace application built for the **Primetrade.ai** Backend Developer Internship assignment. It features a robust Node.js/Express REST API in TypeScript, relational mapping via Prisma ORM to PostgreSQL, JWT-based authentication with Role-Based Access Control (RBAC), and a responsive Premium Neo-Brutalist UI built in React (Vite) styled strictly with custom Tailwind CSS variables.

---

## 🛠️ Technology Stack

### Backend Core
- **Node.js** & **Express** with **TypeScript**
- **Prisma ORM** connecting to **PostgreSQL**
- **Zod** for strict runtime input sanitization & validations
- **JWT (JsonWebToken)** for session authentication (Access token in Authorization headers)
- **Bcrypt** for secure password hashing (10 salt rounds)
- **Helmet** for security headers & **CORS** configuration
- **Express Rate Limit** to block authentication brute-force vectors
- **Morgan** for HTTP request log metrics
- **Redis** client integrated for cache-aside task retrieval with database-fallback safety

### Frontend Core
- **React (Vite)** & **TypeScript**
- **Tailwind CSS** implementing a strict "Technical Utility / Neo-Brutalist" design token system
- **Lucide React** for system icons
- **Axios** for standardized request/response interception and session eviction

---

## 📦 Directory Structure

```text
primetrade-monorepo/
├── package.json               # Root package for workspace management
├── docker-compose.yml         # Container configuration for Postgres & Redis
├── .gitignore                 # System ignore list
├── backend/
│   ├── package.json           # Backend dependency lists & scripts
│   ├── tsconfig.json          # Strict TypeScript compiler options
│   ├── prisma/
│   │   └── schema.prisma      # DB definitions (User & Task models)
│   ├── src/
│   │   ├── app.ts             # Express App setup & middleware pipeline
│   │   ├── index.ts           # Server runner & graceful shutdown controllers
│   │   ├── config/env.ts      # Fail-fast Zod environment variables check
│   │   ├── controllers/       # Route request executors (Auth, Task)
│   │   ├── middlewares/       # Rate limiting, Auth JWT, RBAC, Validate, Error
│   │   ├── routes/            # Route maps (auth, tasks)
│   │   └── utils/             # Caching client, Prisma singleton, custom errors
│   └── .env                   # Local backend configuration
└── frontend/
    ├── package.json           # Frontend dependencies (React, Vite, Tailwind)
    ├── tailwind.config.js     # Premium Brutalist visual token overrides
    ├── postcss.config.js      # PostCSS compilation setup
    ├── index.html             # Main index template (SEO optimized)
    └── src/
        ├── index.css          # Visual theme configs, custom fonts
        ├── main.tsx           # Entry bootstrap
        ├── App.tsx            # Session controller and route switches
        ├── components/        # StatusBadge, TaskModal, ConfirmDialog
        ├── context/           # AuthContext managing token states
        ├── pages/             # Login, Register, Dashboard Layout
        ├── services/api.ts    # Intercepted Axios Client
        └── types/index.ts     # Data interface definitions
```

---

## 🚀 Installation & Local Setup

### Prerequisites
- **Node.js** (v18+ recommended, tested on v24.15.0)
- **NPM** (v9+ recommended, tested on v11.12.1)
- **PostgreSQL** running locally on port `5432` OR via Docker

### Step 1: Clone and Configure Environment
Copy the backend environment templates and customize the variables as needed:
```bash
# In the root directory, configure the environment variables
cp backend/.env.example backend/.env
```
*Note: The default database connection points to a local PostgreSQL instance at `postgresql://postgres:postgrespassword@localhost:5432/primetrade?schema=public`.*

### Step 2: Install Workspace Dependencies
Execute the workspace install from the root folder. This automatically resolves node modules for both the frontend and backend directories:
```bash
npm install --legacy-peer-deps
```

### Step 3: Run Database Migrations
Configure PostgreSQL schema mapping and generate the Prisma Client:
```bash
# Navigate to the backend directory and run migration
cd backend
npx prisma migrate dev --name init
```
This syncs your local PostgreSQL server database with the `User` and `Task` relation tables.

### Step 4: Boot the Servers
You can run both servers concurrently from the root directory:
```bash
# Go back to the root directory
cd ..

# Start backend on http://localhost:5000 and frontend on http://localhost:5173
# (Requires concurrently to run dev servers together, or run them in separate terminals)
# Terminal 1:
npm run dev --workspace=backend

# Terminal 2:
npm run dev --workspace=frontend
```

---

## 🗺️ API Route Specifications (`/api/v1`)

All endpoints are versioned and follow strict REST conventions.

### Authentication Endpoints
- **POST** `/api/v1/auth/register`
  - *Access*: Public (Rate-limited: 20 requests / 15m)
  - *Payload*: `{ "email": "user@email.com", "password": "securepassword", "role": "USER" | "ADMIN" }`
  - *Action*: Hashes password, registers record, signs token, returns `{ success, user, token }`.
- **POST** `/api/v1/auth/login`
  - *Access*: Public (Rate-limited: 20 requests / 15m)
  - *Payload*: `{ "email": "user@email.com", "password": "securepassword" }`
  - *Action*: Verifies credentials, signs token, returns `{ success, user, token }`.
- **GET** `/api/v1/auth/me`
  - *Access*: Private (Requires JWT Bearer header)
  - *Action*: Returns authenticated user details `{ id, email, role, createdAt }`.

### Task CRUD Endpoints
- **POST** `/api/v1/tasks`
  - *Access*: Private (USER/ADMIN) (Rate-limited: 100 requests / 15m)
  - *Payload*: `{ "title": "Deploy code", "description": "Details...", "status": "PENDING" | "IN_PROGRESS" | "COMPLETED" }`
  - *Action*: Creates task scope bound to current user. Invalidates Redis caches.
- **GET** `/api/v1/tasks`
  - *Access*: Private (USER/ADMIN)
  - *Action*: Retrieves list of tasks.
    - Standard **USER** retrieves only their own tasks.
    - **ADMIN** retrieves all tasks across the system (with owner emails included).
    - *Cache*: Integrates cache-aside strategy via Redis. Reads return immediately on cache hit.
- **GET** `/api/v1/tasks/:id`
  - *Access*: Private (USER/ADMIN)
  - *Action*: Fetches detail of a single task. Enforces ownership check (or ADMIN bypass).
- **PUT** `/api/v1/tasks/:id`
  - *Access*: Private (USER/ADMIN)
  - *Payload*: `{ "title": "...", "description": "...", "status": "..." }` (All optional)
  - *Action*: Updates task record. Enforces ownership check (or ADMIN bypass). Invalidates Redis caches.
- **DELETE** `/api/v1/tasks/:id`
  - *Access*: Private (USER/ADMIN)
  - *Action*: Purges task record from database. Enforces ownership check (or ADMIN bypass). Invalidates Redis caches.

---

## ⚡ Scalability Note: Scaling to 10 Million+ Users

Designing a full-stack system to support 10 million+ registered users with peak traffic requires shifting from a monolithic single-database structure to a highly distributed, horizontally scalable architecture. Here is how this code is positioned for that transition:

### 1. Caching Topologies & Caching Strategy
* **Cache-Aside Pattern (Implemented)**: Currently, task reads are fetched via Redis (cached for 5 minutes) and invalidated on writes. Under a 10M+ load, **90% of requests are reads**. Offloading these to cache-nodes protects database CPU.
* **Distributed Redis Cluster**: Transition from a single Redis node to a **Redis Cluster with Master-Slave replication** and sharding. This guarantees low-latency lookups (<2ms) across geographically distributed points.
* **Token Blacklisting**: Use Redis with short TTLs to blacklist revoked JWT tokens, eliminating the need to query PostgreSQL for user sessions on every request.

### 2. Database Scaling: Indexing, Sharding & Read-Replicas
* **Indexes (Implemented)**: The prisma schema includes an index on `tasks.userId` (`@@index([userId])`). Under high user volume, queries filtering tasks by user are optimized ($O(\log N)$ search instead of sequential scans).
* **Read-Write Splitting**: Set up a PostgreSQL cluster with **one Primary (Write) database** and **multiple Read-Replicas**. Write operations (task additions/updates) target the Primary, while read operations (fetching dashboard grids) query the replicas via a load balancer.
* **Horizontal Partitioning (Sharding)**: Shard the `tasks` table across multiple physical database instances based on `userId` ranges or hash. For example, user tasks are split so database A manages IDs ending in `0-3`, database B manages `4-7`, etc.

### 3. Load Balancing & Reverse Proxying
* **Anycast DNS & CDN**: Routes user traffic to the nearest geographic Edge Server (Cloudflare/Fastly) to cache the frontend static bundle.
* **Nginx/HAProxy Ingress**: Acts as a reverse proxy, distributing requests using a round-robin or least-connections algorithm to a pool of stateless Express backend servers running on auto-scaling clusters (e.g., AWS ECS or Kubernetes).
* **SSL Offloading**: The Load Balancer terminates SSL/TLS connections, relieving backend servers from expensive cryptographic compute.

### 4. Transitioning to Microservices
* **Service Decomposition**: Split the monolithic Express app into two distinct microservices:
  1. **Auth Service**: Manages accounts, logins, password encryption, and JWT signing.
  2. **Task Service**: Manages CRUD logic and status mutations.
* **Asynchronous Communication (Message Queues)**: Use **RabbitMQ** or **Apache Kafka** to communicate between services asynchronously. For example, when a user registers, an event `user.created` is emitted, which other microservices (e.g., mailer, logging, tracking) consume without blocking the HTTP registration response.

### 5. Connection Pooling
* At scale, opening a new database connection for each request exhausts server resources. We use connection poolers like **PgBouncer** in transaction mode. PgBouncer keeps a pool of warm connections to PostgreSQL, serving thousands of concurrent incoming API connections with minimal resource usage.
