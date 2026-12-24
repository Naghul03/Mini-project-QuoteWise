# QuoteWise AI — Database Design

## 1. Multi-Database Strategy
QuoteWise AI uses **Flyway** (`spring.flyway.enabled=true`) with Hibernate schema validation (`spring.jpa.hibernate.ddl-auto=validate`) so schema changes never silently drop user data (`create-drop` is never used).

- **MySQL 8.0 Profile (`mysql`, active local DB `mini`):** `backend/src/main/resources/db/migration/mysql/V1__init_schema.sql`
- **PostgreSQL 16 Profile (`postgres`, Docker Compose ready):** `backend/src/main/resources/db/migration/postgresql/V1__init_schema.sql`

## 2. Entity Groups (36 Relational Tables)
1. **Identity & Organizations:** `users`, `customer_profiles`, `companies`, `company_members`, `company_verifications`, `company_services`, `portfolio_projects`, `saved_companies`
2. **Company Pricing & Uploads:** `pricing_rules`, `pricing_catalogs`, `pricing_catalog_versions`, `pricing_features`, `feature_dependencies`, `dataset_uploads`
3. **Projects & Inquiries:** `customer_projects`, `company_inquiries`
4. **Three-Way Conversations & Requirement Intelligence:** `conversations`, `messages`, `project_requirements`, `feature_matches`, `requirement_suggestions`, `requirement_analyses`
5. **Estimation, Snapshots & Quotations:** `pricing_rule_snapshots`, `quotations`, `quotation_versions`, `quotation_items`, `quotation_approvals`
6. **Negotiation:** `negotiations`, `counter_offers`, `negotiation_events`
7. **Deals & Verified Reputation:** `deals`, `service_completions`, `reviews`
8. **Governance & ML Readiness:** `notifications`, `audit_logs`, `ai_classification_feedbacks`

## 3. Data Integrity & Hybrid Demo Isolation
- **Immutability of Approved Quotations:** Every `QuotationVersion` links to a `PricingRuleSnapshot` created at draft/revision time. Updating `pricing_rules` or activating a new `PricingCatalogVersion` never alters past quotations.
- **Hybrid Real + Demo Coexistence:** Core tables store `is_demo` (`BOOLEAN`) so seeded fictional Indian companies (`demo_comp_*`) and newly registered real companies share the exact same schema, APIs, and engines.
- **Reputation Isolation (`DealAndReviewController.recomputeCompanyStats`):** Real companies (`isDemo = false`) exclude demo reviews when computing ratings, and new companies default to `averageRating = NULL` (`No Reviews Yet`) rather than `0`.
- **Single Deal / Single Review Constraints:** `deals.quotation_id` has a `UNIQUE` constraint and `reviews.deal_id` has a `UNIQUE` constraint enforced at both database and service layers.
