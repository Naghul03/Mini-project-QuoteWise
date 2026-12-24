# QuoteWise AI — Testing & Verification Report

All checks listed below were executed after the final application code edits.

## 1. Backend Automated Test Suite (`mvn test`)
Executed via Maven (`quotewise-backend`) against the Spring Boot `test` profile:
- `QuotationCalculationEngineTest` (2 tests):
  - `BigDecimal` `FEATURE_BASED` effort calculation (`20 * 1.5 * 1.3 = 39.00 hrs * ₹1,000 = ₹39,000.00`), 10% discount, 18% GST-exclusive totaling (`₹41,418.00`).
  - Discount cap enforcement (`QuotationValidationException`) and zero invented prices for unknown features.
- `CompanyRankingServiceTest` (1 test):
  - Excludes `DRAFT` / `SUSPENDED` companies from public search and preserves neutral `12.5/25` rating prior for new unrated organizations.
- `EndToEndWorkflowIntegrationTest` (1 test):
  - Full Spring MVC mock integration workflow covering registration/auth, tenant isolation, quotation generation, admin approval, counteroffer/revision, deal acceptance, completion confirmation, and verified review eligibility.
- **Observed Result:** `Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 — BUILD SUCCESS`.

## 2. Live MySQL (`mini`) Persistence & Restart End-to-End Verification
Executed against packaged `quotewise-backend-2.0.0.jar` connected to local MySQL 8.0 (`mini` database, Flyway `mysql/V1__init_schema.sql`, Hibernate `ddl-auto: validate`):
- Verified `/api/health` (`dbProfile: mysql`, `aiMode: mock`).
- Verified 11 seeded fictional Indian demo companies (`8` established + `3` new) on startup.
- Verified duplicate customer email registration rejected (`400 QUOTATION_VALIDATION_ERROR`).
- Verified Company A registration (`Test Chennai Solutions`), service creation, catalog activation, profile publishing, and discovery under `isNewCompany=true`, `averageRating=null`.
- Verified Customer B registration, cross-tenant security blocks (`403 TENANT_ACCESS_DENIED` on `/api/catalogs/me` for Customer and `/api/quotations/demo_quot_1` for Company A).
- Verified Customer B project creation, inquiry, 3-way conversation messages (`4` persisted messages), scope confirmation, Company A quotation generation (`customerName` populated), admin approval (`SENT_TO_CUSTOMER`), counteroffer (`v1`), revised quotation (`v2`), acceptance (`DEAL_CONFIRMED`), duplicate acceptance block (`400`), completion lifecycle (`COMPLETION_REQUESTED` -> `COMPLETED`), dynamic company rating update (`5.00 stars, 1 review`), and analytics counts.
- Stopped Backend #1 and started Backend #2 cleanly against MySQL `mini`: verified `DemoDataSeeder` remained idempotent (`11` demo companies, zero duplicates) and verified Company A, Customer B, conversation messages, revised quotation `v2`, completed deal, verified review, and derived analytics all persisted across backend restart.
- Cleaned temporary E2E test rows afterward so MySQL `mini` contains the clean 11 seeded demo companies.

## 3. Frontend TypeScript Build & Vitest Suite
Executed inside `frontend/`:
- `npm run build` (`tsc -b && vite build`): **PASSED** (`2443 modules transformed`, `dist/` built cleanly with zero TypeScript errors).
- `npm test -- --run` (Vitest `v2.1.9` with `VITE_APP_MODE=mock` in `vitest.config.ts`):
  - `src/test/workflow.test.ts` (3 tests passed)
  - `src/test/quotationEngine.test.ts` (10 tests passed, including `INR` `en-IN` formatting, IST date formatting, Indian phone/PIN/optional GSTIN validation)
  - `src/test/uiComponents.test.tsx` (3 tests passed)
- **Observed Result:** `Test Files 3 passed (3)`, `Tests 16 passed (16)`.
