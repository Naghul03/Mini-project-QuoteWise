# QuoteWise AI — Real-World Upgrade Progress Checklist

- [x] **Phase 1:** Audit existing React/Vite frontend and Spring Boot structure; preserve Black/White/Orange/Yellow design system (`#0A0A0A`, `#FFFFFF`, `#FF6B00`, `#FFD60A`).
- [x] **Phase 2:** Configure MySQL 8 (`mini`, active local profile) + PostgreSQL 16 (`docker-compose.yml`), Flyway migrations (`mysql/` and `postgresql/`), `.env.example`, and Hibernate `validate`.
- [x] **Phase 3:** Implement 36 JPA entities, repositories, and idempotent Indian `DemoDataSeeder` (`is_demo` separation, `8` established + `3` new Indian companies).
- [x] **Phase 4:** Implement Spring Security + BCrypt + JWT (`qw_token` HttpOnly cookie & Bearer auth) + role guards & tenant isolation (`TenantAccessGuard`).
- [x] **Phase 5:** Connect company registration, profile publishing (`DRAFT` -> `PUBLISHED`), Indian discovery filters, and weighted ranking (`45/25/15/10/5`).
- [x] **Phase 6:** Implement server-side CSV/Excel (`Apache POI` / `Commons CSV`) validation, catalog versioning, and INR/GST pricing rules.
- [x] **Phase 7–8:** Connect customer projects, inquiries, private 3-way conversations, and live WebSocket STOMP messaging + real-time notifications.
- [x] **Phase 9:** Integrate persistent `MockAIProvider` (`AI_MODE=mock`) with 10-point completeness scoring and `AIClassificationFeedback`.
- [x] **Phase 10–12:** Implement `BigDecimal` quotation engine, immutable `PricingRuleSnapshot`, admin approval gate, counteroffers, revisions, multi-company comparison, and single-deal enforcement.
- [x] **Phase 13–14:** Connect completion-gated verified reviews, database-derived analytics, and full Indian localization (`INR`, `en-IN`, `Asia/Kolkata` IST, states/cities/PIN/GSTIN, i18n keys).
- [x] **Phase 15:** Execute backend `mvn test` (`4/4`), live MySQL `mini` persistence + backend-restart E2E checks, frontend `tsc -b && vite build`, `vitest` (`16/16`), and update project documentation.
