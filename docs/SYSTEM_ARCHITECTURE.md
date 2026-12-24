# QuoteWise AI — System Architecture

## 1. Architectural Style
QuoteWise AI uses a **modular monolithic** architecture designed for maintainability, clear separation of concerns, and future horizontal/external-AI extensibility without microservice overhead:

- **Frontend (`frontend/`):** React 18 + TypeScript + Vite + Tailwind CSS + Zustand + STOMP (`@stomp/stompjs`) + SheetJS (`xlsx`) + Recharts.
- **Backend (`backend/`):** Java 17 + Spring Boot 3.4.1 (Spring Web, Spring Security, Spring Data JPA, WebSocket STOMP, Flyway, Bean Validation, Apache POI, Commons CSV).
- **Database Layer:** Multi-profile relational support configured via `SPRING_PROFILES_ACTIVE`:
  - `mysql`: MySQL 8.0 (`db/migration/mysql/V1__init_schema.sql`), verified locally against database `mini`.
  - `postgres`: PostgreSQL 16 (`db/migration/postgresql/V1__init_schema.sql`), supported via `docker-compose.yml` or local Postgres.

## 2. Core Business Principle
> **AI understands requirements. Company rules calculate prices. Administrators approve quotations. Customers make the final decision.**

## 3. Frontend & Backend Dual-Mode Support
- **Connected Mode (`VITE_APP_MODE=connected`):** Primary production-like workflow communicating with Spring Boot REST APIs (`/api/**`) and WebSocket STOMP (`/ws`) using JWT Bearer tokens + `HttpOnly` cookie (`qw_token`). Failed requests surface connection errors instead of silently falling back to fake data.
- **Standalone Mock Mode (`VITE_APP_MODE=mock`):** Optional offline/demo mode backed by `localStorage` (`LocalMockRepository`) and `seedData.ts`, used by Vitest unit/UI tests and offline demos.

## 4. Security & Multi-Tenant Isolation
- **Authentication:** BCrypt password hashing (`BCryptPasswordEncoder`), stateless JWT validation (`JwtAuthFilter`), role-based access (`CUSTOMER`, `COMPANY_ADMIN`, `COMPANY_REPRESENTATIVE`, `PLATFORM_ADMIN`).
- **Tenant Guard (`TenantAccessGuard`):** Every company-owned query/mutation verifies `principal.companyId()` against the target resource's `companyId`, preventing cross-tenant catalog, conversation, quotation, or negotiation leakage.
- **WebSocket Authorization:** `WebSocketConfig` validates JWT tokens during STOMP `CONNECT` and authorizes `SUBSCRIBE` destinations (`/topic/conversations/{id}` requires customer/company participant membership; `/topic/notifications/{userId}` requires matching user ID).

## 5. Indian Market Localization
- **Currency:** `INR` formatted via `Intl.NumberFormat('en-IN')` (e.g., `₹1,50,000`).
- **Timezone & Dates:** Timestamps persisted in UTC; displayed in `Asia/Kolkata` (IST) using `DD/MM/YYYY` and 12-hour clock formatting.
- **Validation (`IndianValidationUtils`):** Indian mobile numbers (`+91`), 6-digit PIN codes, optional GSTIN format check, and per-company GST inclusive/exclusive tax settings.
- **i18n Foundation:** English primary (`frontend/src/i18n/translations.ts`), with structured keys ready for Tamil (`ta`) and Hindi (`hi`).
