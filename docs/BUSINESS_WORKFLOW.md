# QuoteWise AI — End-to-End Business Workflow

1. **Company Onboarding & Catalog Activation (`COMPANY_ADMIN`):**
   - Organization registers via `/register/company` (or API `/api/auth/register/company`) with Indian location (`state`, `city`, `pinCode`), optional GSTIN, and INR defaults.
   - Company adds service offerings, portfolio showcases, uploads/validates a pricing CSV or Excel dataset, activates its catalog version, and publishes its profile (`PUBLISHED`).
   - Newly published companies carry `isNewCompany = true` and `No Reviews Yet` (`averageRating = NULL`) — no fake zero-star or synthetic ratings are generated.

2. **Intelligent Discovery (`CUSTOMER`):**
   - Customer searches naturally (e.g., *"I need an e-commerce website for my clothing business"*) filtered by Indian state/city, budget in INR, availability, verification, remote capability, or New Companies.
   - `CompanyRankingService` scores organizations on weighted Relevance (45%), Bayesian Smoothed Ratings (25% — neutral prior `12.5/25` for new companies), Experience (15%), Availability/Responsiveness (10%), and Budget Compatibility (5%).

3. **Three-Way Conversation & Requirement Intelligence:**
   - Customer creates a reusable `CustomerProject` brief and sends independent inquiries to one or more organizations.
   - Each inquiry creates a private `Conversation` room for `(Customer, Company Team, QuoteWise AI)`.
   - Messages stream live over WebSocket (`/topic/conversations/{id}`) and persist in MySQL/PostgreSQL.
   - `MockAIProvider` extracts requirements, scores a 10-point completeness checklist, suggests optional features (which stay excluded unless confirmed by the customer), and matches against that company's active pricing catalog.
   - Company staff can override AI classifications (`complexity`, `risk`, manual catalog mapping / manual hours), automatically recording `AIClassificationFeedback`.

4. **Rule-Based Quotation Generation & Admin Approval Gate:**
   - Backend `QuotationCalculationEngine` computes `FIXED`, `HOURLY`, and `FEATURE_BASED` (`Base Hours * Complexity * Risk * Hourly Rate`) costs with `BigDecimal`, enforces discount caps and GST inclusive/exclusive rules, flags unmatched features, and freezes a `PricingRuleSnapshot`.
   - Every generated draft starts internal (`DRAFT` / `PENDING_REVIEW`). Only a `COMPANY_ADMIN` can approve & publish it (`SENT_TO_CUSTOMER`). Unapproved quotations are blocked by backend business logic and security checks.

5. **Negotiation, Revision History & Comparison:**
   - Customer can compare approved quotations from multiple organizations side-by-side (`CompareQuotationsPage`) or submit counteroffers/scope adjustments (`NegotiationController`).
   - Approved scope/discount/timeline revisions generate an immutable new `QuotationVersion` (`v2`, `v3`), mark prior versions `SUPERSEDED`, and preserve audit logs.

6. **Deal Confirmation, Service Completion & Verified Reviews:**
   - Accepting the latest active quotation confirms a single `Deal` (`DEAL_CONFIRMED`). Duplicate acceptances are rejected.
   - Company advances `WORK_IN_PROGRESS` -> `COMPLETION_REQUESTED`; Customer confirms `COMPLETED`.
   - Only eligible completed deals unlock a single verified review per deal, dynamically updating the organization's `averageRating`, `reviewCount`, and analytics dashboard.
