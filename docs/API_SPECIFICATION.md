# API Specification — QuoteWise AI Backend

Base URL: `http://localhost:8080/api`

| Method | Endpoint | Description | Status |
|---|---|---|---|
| `GET` | `/health` | Service health, AI mode (`mock`), storage mode (`in-memory`) | Implemented |
| `GET` | `/companies?query=&budgetMax=` | Search & rank companies using 45/25/15/10/5 weights | Implemented |
| `POST` | `/ai/analyze` | Analyze requirement message via active `AIProvider` | Implemented |
| `GET` | `/quotations?companyId=` | Tenant-scoped quotation listing | Implemented |
| `POST` | `/quotations/calculate` | Deterministic calculation using company `PricingRule` | Implemented |
| `POST` | `/quotations/{id}/approve` | Admin approval with `X-Company-Id` tenant check | Implemented |
| `POST` | `/quotations/{id}/send` | Enforces approved-only customer dispatch | Implemented |
