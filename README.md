# 🏛️ CivicFix — Smart Civic Issue Reporting & Resolution Platform

> **Engineered for Campus-Level Infrastructure Operations (e.g., IET Agra)**  
> *A full-stack, enterprise-grade civic issue tracking platform built with React, Node.js, Express, MySQL, and Cloudinary.*

![React](https://img.shields.io/badge/Frontend-React_18_|_Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![NodeJS](https://img.shields.io/badge/Backend-Node.js_|_Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MySQL](https://img.shields.io/badge/Database-MySQL_8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JWT](https://img.shields.io/badge/Security-JWT_|_RBAC-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

---

## 📌 1. The Problem & Solution

### The Problem
In academic institutions and large campus environments like **IET Agra**, infrastructure issues — such as broken classroom fans, water pipe leakages, street light failures, or sanitation oversights — frequently vanish into administrative black holes. Complaints filed over verbal reports or fragmented messaging channels suffer from a lack of accountability, zero status visibility, duplicate reporting overhead, and no historical record for maintenance auditing.

### The CivicFix Solution
**CivicFix** digitizes and structures the complete lifecycle of physical campus infrastructure problems into an auditable, state-machine workflow:

$$\text{Reported} \longrightarrow \text{Under Review} \longrightarrow \text{Assigned} \longrightarrow \text{In Progress} \longrightarrow \text{Resolved} \longrightarrow \text{Verified}$$

Citizens gain real-time transparency and geolocation tracking; maintenance staff receive structured tasks; and campus admins access real-time Recharts analytics, spatial duplicate prevention, and staff workload dispatch controls.

---

## ✨ 2. Key Engineering Features

- 🔐 **Role-Based Access Control (RBAC)**  
  Enforces strict authorization boundaries across three user roles: **Citizen** (Students/Residents), **Staff** (Maintenance Teams), and **Admin** (Campus Operations). JWT tokens encapsulate role claims enforced at both Express API endpoints (`checkRole`) and React router layers (`ProtectedRoute`).

- ⚡ **Atomic Database Transactions & State Machine**  
  Status updates trigger explicit MySQL transactions (`connection.beginTransaction()`, `commit()`, `rollback()`). Updating issue status simultaneously writes an audit record to `issue_status_history` and dispatches an in-app notification to the citizen reporter. If any database write fails, the entire transaction rolls back cleanly.

- 📜 **Immutable Audit Trail Tracking**  
  Status history is stored non-destructively in a dedicated `issue_status_history` table rather than mutating state silently. This provides compliance logging, exact state transition timestamps (`changed_at`), and user accountability (`changed_by`).

- 🗺️ **Geospatial Pinpointing & Media Streaming**  
  Integrated **Leaflet + OpenStreetMap** interactive mapping allows citizens to click anywhere on campus to capture exact coordinate pin markers (`latitude`, `longitude`). Media evidence is processed in-memory via **Multer** buffer streams and uploaded directly to **Cloudinary CDN**.

- 🛡️ **Spatial Duplicate Issue Detection Algorithm**  
  Prevents duplicate issue spamming by evaluating incoming reports against active database records:
  $$\text{Duplicate Criteria} = (\text{Category}_{\text{new}} == \text{Category}_{\text{active}}) \;\land\; (|\text{Lat}_{\text{new}} - \text{Lat}_{\text{active}}| < 0.001) \;\land\; (|\text{Lng}_{\text{new}} - \text{Lng}_{\text{active}}| < 0.001)$$
  Returns an interactive warning modal flagging existing ticket IDs while retaining a *"Submit Issue Anyway"* bypass option.

- 📊 **Recharts Executive Analytics Dashboard**  
  Provides administrators with category distribution bar charts, KPI counters (Pending, In Progress, Resolved), and staff assignment dispatch tables.

---

## 🛠️ 3. Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite 5, React Router DOM v6 |
| **Styling & Icons** | Tailwind CSS v3, Lucide React Icons, Glassmorphism UI |
| **Analytics & Maps** | Recharts v2, Leaflet v1.9, React-Leaflet v4 |
| **Backend Runtime** | Node.js, Express.js (Controller-Route-Middleware Architecture) |
| **Database & ORM** | MySQL 8.0 with `mysql2/promise` Connection Pooling |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` (Salt factor = 10) |
| **Storage & Uploads** | Multer (`memoryStorage`), Cloudinary SDK v2 Stream |

---

## 🏗️ 4. Architecture & Database Design

### System Architecture Flow Diagram

```
 +-----------------------------------------------------------------------------------+
 |                               REACT 18 FRONTEND                                   |
 |  [AuthContext]  ->  [Axios Interceptor]  ->  [Leaflet Map]  ->  [Recharts Analytics] |
 +----------------------------------------+------------------------------------------+
                                          |
                                HTTP REST / JSON API (JWT Bearer Header)
                                          |
 +----------------------------------------v------------------------------------------+
 |                              EXPRESS.JS BACKEND                                   |
 |  [server.js]  ->  [authMiddleware]  ->  [issueController]  ->  [uploadMiddleware]   |
 +-------------------+------------------------------------+--------------------------+
                     |                                    |
            MySQL Pool Queries                   Multipart Memory Buffer
                     |                                    |
 +-------------------v-------------------+       +--------v--------------------------+
 |          MYSQL DATABASE               |       |         CLOUDINARY CDN            |
 |  users, departments, categories,      |       |  Host photo evidence images       |
 |  issues, issue_status_history,        |       |  and return secure URLs           |
 |  issue_assignments, notifications     |       +-----------------------------------+
 +---------------------------------------+
```

### Relational Database Schema Map

```sql
users (id, name, email, password_hash, role, created_at)
  │
  ├──► issues (id, user_id*, category_id*, title, description, latitude, longitude, image_url, priority, status, created_at, updated_at)
  │      │
  │      ├──► issue_status_history (id, issue_id*, old_status, new_status, changed_by*, changed_at)
  │      ├──► issue_assignments (id, issue_id*, staff_id*, assigned_at)
  │      └──► notifications (id, user_id*, issue_id*, message, is_read, created_at)
  │
departments (id, name, created_at)
  └──► categories (id, name, department_id*, created_at)
```

> **Engineering Design Rationale — Dedicated Audit Table vs. In-Place Update:**  
> Simply updating `issues.status` in-place destroys historical operational context. By maintaining a separate `issue_status_history` table, CivicFix ensures:
> 1. **Complete Accountability:** Every state change records `changed_by` (who authorized the change) and `changed_at` (exact timestamp).
> 2. **SLA & Performance Analytics:** Enables campus admins to measure average resolution time between states (e.g., time elapsed from `Assigned` to `Resolved`).
> 3. **Non-Destructive Audit Log:** Reverts or investigations into misclassified issues can trace the exact chain of status updates.

---

## ⚡ 5. Local Setup & Installation Guide

### Prerequisites
- Node.js (v18.x or higher)
- MySQL Server (v8.0 or higher)
- Cloudinary Account (Free tier)

### 1. Clone Repository & Environment Setup
```bash
git clone https://github.com/Krishn-PratapPr/Civic-Fix.git
cd Civic-Fix
```

### 2. Backend Database Initialization
1. Start your local MySQL service.
2. Open MySQL CLI or Workbench and run the master schema script:
```bash
mysql -u root -p < civicfix-backend/schema.sql
```

### 3. Backend Setup & Run
```bash
# Navigate to backend directory
cd civicfix-backend

# Install dependencies
npm install

# Create environment configuration file
cp .env.example .env
```

*Configure your `.env` credentials:*
```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=civicfix_db
DB_PORT=3306
JWT_SECRET=civicfix_super_secret_jwt_key_2026
JWT_EXPIRES_IN=24h
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

*Start Node backend server:*
```bash
npm run dev
# Server running at http://localhost:5000
```

### 4. Frontend Setup & Run
Open a new terminal window:
```bash
# Navigate to frontend directory
cd civicfix-frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
# Application running at http://localhost:3000
```

---

## 🔑 6. Environment Variables Reference

```env
# Server Port
PORT=5000

# MySQL Connection Parameters
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=civicfix_db
DB_PORT=3306

# JSON Web Token Secret
JWT_SECRET=your_custom_jwt_secret_string
JWT_EXPIRES_IN=24h

# Cloudinary Storage API Keys
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🤝 7. License & Author

Developed by **Krishn Pratap** for campus-level infrastructure resolution operations. Distributed under the ISC License.
