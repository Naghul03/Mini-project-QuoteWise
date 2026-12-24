# QuoteWise AI — Entity-Relationship (ER) Diagram

All 36 relational entities are managed via Flyway (`V1__init_schema.sql` for both MySQL 8 and PostgreSQL 16) and mapped cleanly in JPA (`backend/src/main/java/com/quotewise/entity/`).

```mermaid
erDiagram
    USERS ||--o| CUSTOMER_PROFILES : "has"
    USERS ||--o{ COMPANY_MEMBERS : "belongs to"
    COMPANIES ||--o{ COMPANY_MEMBERS : "employs"
    COMPANIES ||--o{ COMPANY_SERVICES : "offers"
    COMPANIES ||--o{ PORTFOLIO_PROJECTS : "showcases"
    COMPANIES ||--o| COMPANY_VERIFICATIONS : "undergoes"
    COMPANIES ||--o| PRICING_RULES : "configures"
    COMPANIES ||--o| PRICING_CATALOGS : "owns"
    PRICING_CATALOGS ||--o{ PRICING_CATALOG_VERSIONS : "versions"
    PRICING_CATALOG_VERSIONS ||--o{ PRICING_FEATURES : "contains"
    PRICING_FEATURES ||--o{ FEATURE_DEPENDENCIES : "requires"
    COMPANIES ||--o{ DATASET_UPLOADS : "imports"

    USERS ||--o{ CUSTOMER_PROJECTS : "creates"
    CUSTOMER_PROJECTS ||--o{ COMPANY_INQUIRIES : "generates"
    COMPANIES ||--o{ COMPANY_INQUIRIES : "receives"
    COMPANY_INQUIRIES ||--|| CONVERSATIONS : "opens private"
    CONVERSATIONS ||--o{ MESSAGES : "stores"
    CONVERSATIONS ||--o{ PROJECT_REQUIREMENTS : "extracts"
    PROJECT_REQUIREMENTS ||--o| FEATURE_MATCHES : "matches"
    CONVERSATIONS ||--o{ REQUIREMENT_SUGGESTIONS : "proposes"
    CONVERSATIONS ||--o| REQUIREMENT_ANALYSES : "scores"

    CONVERSATIONS ||--o{ QUOTATIONS : "generates"
    QUOTATIONS ||--o{ QUOTATION_VERSIONS : "revises"
    PRICING_RULE_SNAPSHOTS ||--o{ QUOTATION_VERSIONS : "freezes rules"
    QUOTATION_VERSIONS ||--o{ QUOTATION_ITEMS : "itemizes"
    QUOTATION_VERSIONS ||--o{ QUOTATION_APPROVALS : "audits"

    QUOTATIONS ||--o| NEGOTIATIONS : "opens"
    NEGOTIATIONS ||--o{ COUNTER_OFFERS : "records"
    NEGOTIATIONS ||--o{ NEGOTIATION_EVENTS : "logs"

    QUOTATIONS ||--o| DEALS : "confirms"
    DEALS ||--o| SERVICE_COMPLETIONS : "tracks"
    DEALS ||--o| REVIEWS : "receives 1 eligible"

    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ SAVED_COMPANIES : "bookmarks"
    COMPANIES ||--o{ AUDIT_LOGS : "tracks"
    COMPANIES ||--o{ AI_CLASSIFICATION_FEEDBACKS : "logs overrides"
```
