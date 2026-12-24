# QuoteWise AI — REST API & WebSocket Documentation

Base URL: `http://localhost:8080/api` | WebSocket STOMP Endpoint: `ws://localhost:8080/ws`

## 1. Health & Authentication (`/api/health`, `/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Reports service status, active DB profile (`mysql`/`postgres`), `aiMode`, and `demoSeedEnabled`. |
| `POST` | `/api/auth/register/customer` | Public | Registers a real customer with BCrypt hashing, Indian validation, and JWT token/cookie. |
| `POST` | `/api/auth/register/company` | Public | Creates company (`DRAFT`, `UNVERIFIED`, `isNewCompany=true`), `COMPANY_ADMIN`, default `INR` rule, and catalog. |
| `POST` | `/api/auth/login` | Public | Verifies email + BCrypt password and issues JWT cookie + Bearer token. |
| `POST` | `/api/auth/demo-login/{userId}` | Dev/Demo | Signs into a seeded demo user when `DEMO_SEED_ENABLED=true`. |
| `GET` | `/api/auth/demo-accounts` | Public (if demo enabled) | Lists seeded demo accounts for quick switching. |
| `GET` | `/api/auth/me` | Authenticated | Returns current user DTO. |
| `POST` | `/api/auth/logout` | Public | Clears `qw_token` HttpOnly cookie. |

## 2. Company Discovery & Management (`/api/companies`)
- `GET /api/companies/search`: Public search with weighted ranking (`query`, `category`, `state`, `city`, `budgetMax`, `minRating`, `technology`, `availability`, `verificationStatus`, `onlyNew`, `hideDemo`, `supportsRemote`, `sortBy`, `page`, `size`). Only returns `PUBLISHED` companies.
- `GET /api/companies/{id}`: Public company profile, portfolio, services, and visible reviews (never leaks confidential pricing rules unless `showPublicPricing=true`).
- `GET /api/companies/me` / `PUT /api/companies/me`: Company Admin/Rep organization profile management.
- `POST /api/companies/me/publish?publish=true|false`: Transitions profile between `DRAFT` and `PUBLISHED`.
- `POST /api/companies/me/services` & `POST /api/companies/me/portfolio`: Manage services and portfolio items.

## 3. Pricing Datasets & Catalogs (`/api/catalogs`, `/api/datasets`)
- `GET /api/catalogs/me`: Tenant-scoped active/archived catalog versions, rules, and upload history.
- `PUT /api/catalogs/me/rules`: Update hourly rate, multipliers, max discount cap, GST %, and tax-inclusive mode.
- `POST /api/datasets/upload`: Server-side Apache POI (`.xlsx`) & Commons CSV validation (non-negative checks, duplicate names, dependency validation).
- `POST /api/catalogs/me/activate`: Publishes a new `ACTIVE` catalog version (`ARCHIVED` on prior version).

## 4. Projects, Inquiries, Conversations & AI (`/api/projects`, `/api/inquiries`, `/api/conversations`, `/api/ai`)
- `GET/POST /api/projects`, `GET/POST /api/inquiries`
- `GET /api/conversations`, `GET /api/conversations/{id}/room`, `POST /api/conversations/{id}/read`
- `POST /api/conversations/{id}/messages`: Persists message, broadcasts to STOMP `/topic/conversations/{id}`, optionally invokes `AIProvider`, and notifies the counterparty.
- `POST /api/conversations/{id}/confirm-scope`, `POST /api/suggestions/{id}/respond`, `PUT /api/requirements/{id}`, `POST /api/conversations/{id}/requirements`
- `POST /api/ai/analyze/{conversationId}`: Re-runs `MockAIProvider` completeness analysis & feature matching.

## 5. Quotations, Approvals & Negotiations (`/api/quotations`, `/api/approvals`, `/api/negotiations`)
- `GET /api/quotations`, `GET /api/quotations/{id}`, `POST /api/quotations/generate/{conversationId}`, `PUT /api/quotations/{id}/draft`
- `POST /api/approvals/{quotationId}`: Human approval gate (`APPROVED`, `REJECTED`, `CLARIFICATION_REQUESTED`) with audit trail.
- `POST /api/quotations/{id}/respond`: Customer decision (`ACCEPT`, `REJECT`, `REQUEST_CHANGES`); `ACCEPT` atomically confirms `Deal` (blocks duplicate/superseded/unapproved acceptance).
- `GET /api/negotiations`, `POST /api/negotiations/{quotationId}/counteroffer`, `POST /api/negotiations/{quotationId}/respond`

## 6. Deals, Reviews, Analytics & Platform Admin
- `GET /api/deals`, `POST /api/deals/{dealId}/lifecycle?nextStatus=...`
- `GET /api/reviews/mine`, `POST /api/reviews`, `PUT /api/reviews/{id}`, `POST /api/reviews/{id}/report`
- `GET /api/notifications`, `POST /api/notifications/{id}/read`, `POST /api/notifications/read-all`
- `GET/POST /api/customers/saved`
- `GET /api/analytics/company`
- `GET /api/admin/overview`, `POST /api/admin/companies/{id}/verify`, `POST /api/admin/companies/{id}/suspend`, `POST /api/admin/users/{id}/toggle-status`, `POST /api/admin/reviews/{id}/moderate`
