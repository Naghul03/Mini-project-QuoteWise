# QuoteWise AI — An AI-Powered Service Marketplace and Intelligent Quotation System

> **Core Principle:** *AI understands requirements. Company rules calculate prices. Administrators approve quotations. Customers make the final decision.*

QuoteWise AI is a full-stack, Indian-localized B2B/B2C service marketplace and quotation management platform connecting customers with software and service organizations. It combines natural-language company discovery, a real-time WebSocket three-way conversation room (**Customer + Company + QuoteWise AI Assistant**), structured requirement completeness scoring, CSV/Excel company pricing datasets, `BigDecimal` rule-based INR quotation calculation, human administrator approval gates, counteroffer negotiation with version history, side-by-side comparison, and completion-verified customer reviews.

---

## Architecture & Implementation Scope

| Layer | Technology & Mode |
|---|---|
| **Frontend (`frontend/`)** | React 18, TypeScript, Vite, Tailwind CSS, Zustand, Recharts, SheetJS (`xlsx`), `@stomp/stompjs` WebSocket client |
| **Backend (`backend/`)** | Java 17, Spring Boot 3.4.1, Spring Security (BCrypt + JWT `HttpOnly` cookies / Bearer tokens), Spring Data JPA, WebSocket STOMP (`/ws`), Flyway, Apache POI, Apache Commons CSV |
| **Database** | **MySQL 8.0** (active local `mysql` profile, database `mini`) and **PostgreSQL 16** (`postgres` profile + `docker-compose.yml`), 36 relational tables via Flyway `V1__init_schema.sql` |
| **AI Mode (`AI_MODE=mock`)** | Context-aware deterministic `MockAIProvider` implementing `AIProvider`. Clearly labeled as simulated AI in the UI; ready to swap for `gemini` or `openai` via environment variables without redesigning workflows. |

### Actual vs. Simulated Features
- **Real & Persistent (Database-Backed):** Customer & company registration, BCrypt authentication, JWT & role-based security, cross-tenant data isolation, Indian phone/PIN/optional GSTIN validation, company profile publishing (`DRAFT` / `PUBLISHED`), CSV/Excel catalog validation & versioning, weighted company discovery (`45/25/15/10/5`), private 3-way conversations over WebSocket + REST, requirement management, `BigDecimal` INR estimation + GST calculation, immutable `PricingRuleSnapshot`, admin approval & audit trails, counteroffer revisions, deal lifecycle tracking, completion-gated verified reviews, real-time notifications, and database-derived analytics.
- **Simulated (Environment-Toggled, Keyless):** `MockAIProvider` (`AI_MODE=mock`) handles requirement extraction, suggestions, negotiation tips, and comparison summaries using deterministic scenario rules; password recovery displays mock notices until SMTP is configured; `AIClassificationFeedback` collects ML-ready datasets without claim of trained ML models.

---

## Indian Market Localization
- **Currency:** Default `INR` formatted via `Intl.NumberFormat('en-IN')` (e.g., `₹1,50,000`).
- **Date & Timezone:** UTC timestamps rendered in **IST (`Asia/Kolkata`)** (`DD/MM/YYYY`, 12-hour clock).
- **Geography & Compliance:** Supports Indian states, union territories, cities (Chennai, Bengaluru, Hyderabad, Mumbai, Pune, New Delhi, Coimbatore, Kochi, Madurai, Ahmedabad, Kolkata, Jaipur, Noida, Gurugram), remote support toggle, optional GSTIN format validation, and company-specific GST inclusive/exclusive policies.
- **Multilingual Foundation:** English primary UI with i18n dictionary readiness (`frontend/src/i18n/translations.ts`) for Tamil (`ta`) and Hindi (`hi`).

---

## Quick Start & Setup Instructions

### 1. Configure Environment Variables
Copy the placeholder environment files (never commit real `.env` secrets):
```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
```
Key root `.env` variables:
- `SPRING_PROFILES_ACTIVE=mysql` (or `postgres`)
- `DB_HOST=localhost`, `DB_PORT=3306` (or `5432` for Postgres), `DB_NAME=mini`, `DB_USERNAME=your_database_username`, `DB_PASSWORD=your_database_password`
- `JWT_SECRET=your_secure_secret_minimum_32_characters`
- `AI_MODE=mock`
- `DEMO_SEED_ENABLED=true`

Key `frontend/.env` variables:
- `VITE_APP_MODE=connected` (`mock` runs standalone offline demo mode)
- `VITE_API_BASE_URL=http://localhost:8080/api`
- `VITE_WS_URL=ws://localhost:8080/ws`

### 2. Database Setup (MySQL or PostgreSQL)
- **Local MySQL 8:** Ensure database `mini` exists (`CREATE DATABASE IF NOT EXISTS mini;`). Flyway runs `backend/src/main/resources/db/migration/mysql/V1__init_schema.sql` automatically on backend startup.
- **PostgreSQL via Docker Compose:**
  ```bash
  docker compose up -d postgres
  ```
  Then set `SPRING_PROFILES_ACTIVE=postgres` and `DB_PORT=5432` in `.env`.

### 3. Start the Backend (`backend/`)
Requires JDK 17+ and Maven 3.9+:
```bash
cd backend
mvn spring-boot:run
```
Health check: `GET http://localhost:8080/api/health`

### 4. Start the Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Demonstration Accounts (`DEMO_SEED_ENABLED=true`)
When demo seeding is active (non-production), `DemoDataSeeder` idempotently seeds **8 established Indian companies**, **3 newly registered Indian companies** (`New Company` / `No Reviews Yet`), demo customers, company admins/reps, and a platform admin.

| Role | Name | Email | Demo Password | Organization |
|---|---|---|---|---|
| **Customer** | Ananya Ramanathan | `ananya@kaveriwear.demo` | `Demo@1234` | Kaveri Heritage Wear (Chennai) |
| **Customer** | Dr. Siddharth Rao | `siddharth@apollohealth.demo` | `Demo@1234` | Namma Clinic (Bengaluru) |
| **Customer** | Rohan Deshmukh | `rohan@spicejunction.demo` | `Demo@1234` | Spice Junction (Pune) |
| **Company Admin** | Karthik Subramanian | `karthik@coromandeltech.demo` | `Demo@1234` | Coromandel Commerce Tech (Chennai) |
| **Company Rep** | Divya Venkatesh | `divya@coromandeltech.demo` | `Demo@1234` | Coromandel Commerce Tech (Chennai) |
| **Company Admin** | Meenakshi Iyer | `meenakshi@induscommerce.demo` | `Demo@1234` | IndusCommerce Labs (Bengaluru) |
| **Company Admin** | Pranav Kulkarni | `pranav@deccanstack.demo` | `Demo@1234` | Deccan MedCore Systems (Hyderabad) |
| **Platform Admin** | Aarav Menon | `admin@quotewise.in` | `Demo@1234` | QuoteWise Platform Moderation |

You can also use the UI **Demo Account Switcher** in development mode or register brand-new real companies and customers directly.

---

## Verification & Testing Commands

```bash
# Backend unit & Spring Boot integration tests (4 tests)
cd backend
mvn test

# Frontend TypeScript check, production build, and Vitest suite (16 tests)
cd frontend
npm run build
npm test -- --run
```

See detailed results and live MySQL `mini` persistence/restart verification logs in [TESTING_REPORT.md](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/TESTING_REPORT.md).

---

## Additional Documentation
- [System Architecture](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/SYSTEM_ARCHITECTURE.md)
- [Database Design](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/DATABASE_DESIGN.md)
- [Entity-Relationship Diagram](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/ER_DIAGRAM.md)
- [API & WebSocket Documentation](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/API_DOCUMENTATION.md)
- [Business Workflow](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/BUSINESS_WORKFLOW.md)
- [AI Integration Plan](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/AI_INTEGRATION_PLAN.md)
- [Testing & Verification Report](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/TESTING_REPORT.md)
- [Development Progress](file:///c:/Users/admin/Downloads/Mini_project-QuoteWise/docs/DEVELOPMENT_PROGRESS.md)
