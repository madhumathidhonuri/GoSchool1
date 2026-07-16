# GoSchool - School Bus Tracking & Management System

A multi-tenant, high-concurrency GPS and school bus tracking platform designed for educational institutions. It features a multi-port TCP daemon that ingests raw telemetry packets from **BSTPL-17**, **AIS140/tNavIC**, and **Concox (V5/VL149/GT800)** GPS devices, tracking school buses in real-time, managing student pickup/drops, and alerting parents. It buffers records in Redis and asynchronously writes to a PostgreSQL database (optimized with TimescaleDB) and publishes real-time WebSocket events.

---

## 🏗️ System Architecture & Components

GoSchool consists of four primary components:
1. **TCP Daemon (`tcp-server/server.js`)**: Runs isolated net socket listeners on separate ports side-by-side:
   - **Port 5000** for **BSTPL-17** devices (terminated with `#`).
   - **Port 5001** for **AIS140 / tNavIC** devices (terminated with `*`).
   - **Port 5002** for **Concox** devices (binary protocol).
   It parses raw data, validates IMEI identification, pushes to Redis Pub/Sub channels for decoupling, and writes diagnostic logs.
2. **REST API Server (`backend/server.js`)**: An Express.js backend (Port 3001) that handles multi-tenant authentication, RBAC administration, CRUD of schools, vehicles, students, parents, drivers, attendants, routes, stops, billing, and audits.
3. **WebSockets Publisher**: Managed via Socket.io inside the Express server, subscribing to Redis channels and piping live school bus positions and telemetry details directly to active client rooms.
4. **Web Frontend (`frontend/`)**: A Vite-powered React single page application (SPA) with styled dashboards using Framer Motion, Leaflet maps, Recharts analytics, and Lucide icons, offering specialized views for administrators.

```
┌──────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐
│ BSTPL-17 GPS Device  │   │  AIS140 GPS Device   │   │  Concox GPS Device   │
└──────────┬───────────┘   └──────────┬───────────┘   └──────────┬───────────┘
           │                          │                          │
           │ TCP (Port 5000)          │ TCP (Port 5001)          │ TCP (Port 5002)
           └───────────┬──────────────┴──────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────┐
│     TCP Daemon (Tri-protocol listeners)         │
└──────────────────────┬──────────────────────────┘
                       │
                       │ Redis Pub/Sub
                       ▼
┌────────────────────────────────────────────────────────────────────────┐
│                              API Server                                │
├───────────────────────────────────┬────────────────────────────────────┤
│           Socket.io               │             REST API               │
└─────────────────┬─────────────────┴──────────────────┬─────────────────┘
                   │                                    │
                   │ WebSockets (Port 3001)             │ HTTP REST
                   ▼                                    ▼
┌───────────────────────────────────┐        ┌───────────────────────────┐
│          React Frontend           │        │      PostgreSQL 15+       │
└───────────────────────────────────┘        │      (TimescaleDB)        │
                                             └───────────────────────────┘
```

---

## 📂 Directory Structure

```
goschool/
├── backend/              # Express REST API, controllers, and socket managers
│   ├── config/           # DB, env, and Redis configurations
│   ├── controllers/      # Route controllers (school, student, driver, routes, etc.)
│   ├── middleware/       # JWT auth, RBAC authorization, validations
│   ├── models/           # DB access queries
│   └── routes/           # Router registrations (schoolRoutes, studentRoutes, etc.)
├── database/             # Postgres initial schema, seeds, and SQL migrations
│   ├── schema.sql        # Full base database tables declaration
│   ├── school_bus_migration.sql # School bus domain tables (schools, students, parents, routes)
│   ├── timescale_migration.sql  # TimescaleDB hypertable config
│   └── ...
├── frontend/             # Vite + React web application
│   ├── src/              # Page layouts, dashboard components, maps, hooks
│   └── public/           # Static asset files
├── scripts/              # Command-line tools (init, simulator, migration runner)
├── tcp-server/           # TCP net socket daemon
│   ├── parser/           # Telemetry packet parsers
│   └── server.js         # Tri-port TCP listeners
├── ecosystem.config.js   # PM2 configuration for production
├── deploy.sh             # EC2 deployment automation script
└── .env.example          # Sample environment configuration template
```

---

## 🗄️ Database Schema & TimescaleDB Optimization

The system operates on relational tables with cascades, indices, and auto-updating triggers:

### Core Hierarchy & Fleet
* **`organizations`**: Tenants configured in a three-tier tree structure (`super` → `dealer` → `customer`).
* **`schools`**: Educational institutions registered on the platform.
* **`users`**: Platform administrators and school admins.
* **`vehicles`**: Physical school buses equipped with GPS modules.
* **`devices`**: Registered tracking hardware models linked to organizational nodes.

### School Bus Management
* **`students`**: Students assigned to specific buses, routes, and stops.
* **`parents`**: Parent profiles linked to students, with notification preferences (SMS/Push/Voice).
* **`drivers` & `bus_attendants`**: Staff profiles assigned to vehicles and routes.
* **`routes` & `bus_stops`**: Predefined bus paths and scheduled stops with expected arrival/departure times.

### Telemetry & Diagnostics (TimescaleDB Optimized)
* **`gps_points`**: High-frequency writes containing telemetry (latitude, longitude, speed, direction, ignition, alerts). 
  > [!TIP]
  > In production, this table is converted to a **TimescaleDB Hypertable** partitioned into 7-day chunks.
* **`vehicle_latest_state`**: A denormalized, single-row-per-vehicle table optimized for fast dashboard read updates.
* **`alerts`**: Telemetry warning logs (e.g., ignition status, battery low, geofence enter/exit, speed thresholds).
* **`raw_packets`**: Debugging logs that store unparsed TCP streams.
* **`audit_logs`**: System auditing that keeps audit trails of organization, vehicle, and configuration updates.

---

## ⚙️ Configuration & Environment Variables

Create a `.env` file in the root directory. Copy the properties from `.env.example`:

| Variable | Description | Default Value |
| :--- | :--- | :--- |
| `DB_HOST` | PostgreSQL Database Server Host | `127.0.0.1` |
| `DB_PORT` | PostgreSQL Database Connection Port | `5432` |
| `DB_NAME` | PostgreSQL Database Name | `fueltracks` (or your DB name) |
| `DB_USER` | PostgreSQL Username | `postgres` |
| `DB_PASS` | PostgreSQL Password | `postgres` |
| `REDIS_HOST`| Redis Server Host | `127.0.0.1` |
| `REDIS_PORT`| Redis Server Port | `6379` |
| `JWT_SECRET`| Cryptographic key for signing JSON Web Tokens | *Required in Prod* |
| `API_PORT`  | Port for REST API and WebSockets | `3001` |

---

## 🚀 Installation & Setup

### 1. Prerequisites
Ensure you have **Node.js (v18+)**, **PostgreSQL (15+)** with the TimescaleDB extension installed, and **Redis**.

### 2. Node Modules Setup
Run from the root directory:
```bash
npm install
npm --prefix frontend install
```

### 3. Database Setup
To cleanly update an existing database structure with all migrations (including `school_bus_migration.sql`):
```bash
npm run db:migrate
```

*(For fresh setups or timescale initialization, see scripts in `package.json`)*

---

## 🏃 Running the Application

Launch the systems using the package scripts:

* **Start REST API Backend (Port 3001)**:
  ```bash
  npm run start:api
  ```

* **Start TCP Socket Receiver (Ports 5000, 5001, 5002)**:
  ```bash
  npm run start:tcp
  ```

* **Start React Web Frontend (Port 5173)**:
  ```bash
  npm run start:frontend
  ```

---

## 🧪 REST API Endpoints

### 🔐 Authentication
* **POST** `/api/auth/login` — Login endpoint. Returns JWT Token.
* **GET** `/api/auth/me` — Retrieve active user session profile details.

### 🚌 School Bus Management
* **GET / POST / PUT / DELETE** `/api/schools` — Manage Schools.
* **GET / POST / PUT / DELETE** `/api/students` — Manage Students.
* **GET / POST / PUT / DELETE** `/api/parents` — Manage Parents and notification settings.
* **GET / POST / PUT / DELETE** `/api/drivers` — Manage Drivers and licensing details.
* **GET / POST / PUT / DELETE** `/api/attendants` — Manage Bus Attendants.
* **GET / POST / PUT / DELETE** `/api/routes` — Manage Routes and assign vehicles/staff.
* **GET / POST / PUT / DELETE** `/api/route-stops` — Manage Bus Stops along specific routes.

### 🚚 Vehicles & Fleet
* **GET** `/api/vehicles` — List active school buses with live positions.
* **GET** `/api/vehicles/:id` — Details of a single vehicle.
* **GET** `/api/vehicles/:id/history` — Historical coordinate logs.

### 🏢 Tenant & Admin Operations (`/api/admin/*`)
* **GET / POST / PUT / DELETE** `/api/admin/orgs` — Manage Organizations (Tenant tree nodes).
* **GET / POST / PUT / DELETE** `/api/admin/users` — Platform users administration.
* **GET** `/api/admin/devices` — View registered network tracking items.

### 📊 Reports (`/api/reports/*`)
* **GET** `/api/reports/trip` — Summary of trips completed.
* **GET** `/api/reports/route-history` — Complete track trace of historical path.
* **GET** `/api/reports/dashboard` — Live counts and statistical parameters.

### ⚙️ Organization Settings & White-Labeling (`/api/profile/*`)
* **GET** `/api/profile` — Fetch custom theme colors, logos, and organization profile rules.
