# QuoteWise AI — AI Integration Plan

## 1. Current Phase (`AI_MODE=mock`)
No external LLM credentials (`GEMINI_API_KEY`, `OPENAI_API_KEY`) are required. All AI interactions execute through `MockAIProvider` implementing the `AIProvider` interface (`backend/src/main/java/com/quotewise/ai/AIProvider.java`) and are clearly labeled as simulated AI in the UI.

- Supported scenarios: E-Commerce & Retail Storefronts, Hospital & Clinic Management Systems, Restaurant Ordering & POS Companions, Manufacturing ERP & Workflow Automation, plus general Web/Mobile applications.
- Outputs are context-aware and persisted directly into `requirement_analyses`, `project_requirements`, `requirement_suggestions`, and `messages`.
- Guardrails: The AI layer **never** computes final quotation money (`QuotationCalculationEngine` computes all INR pricing using `BigDecimal`), **never** auto-includes unconfirmed optional features, and **never** approves discounts or quotations.

## 2. Future Live LLM Integration (`AI_MODE=gemini` / `openai`)
`application.yml` already binds:
```yaml
quotewise:
  ai:
    mode: ${AI_MODE:mock}
    api-key: ${AI_API_KEY:}
    model: ${AI_MODEL:}
```
To enable real LLM inference later:
1. Implement `GeminiAIProvider` / `OpenAIAIProvider` implementing `AIProvider` (`analyzeConversation`, `assistNegotiation`, `compareQuotations`).
2. Supply `AI_MODE=gemini`, `AI_API_KEY=...`, `AI_MODEL=...` via `.env`.
3. Validate structured JSON output against existing DTO schemas while continuing to treat user messages and AI outputs as untrusted inputs before matching/pricing.

## 3. Future ML Training Readiness
- `ai_classification_feedbacks` stores AI-predicted vs. human-corrected complexity/risk pairs for future Random Forest complexity/effort training.
- `quotations`, `negotiations`, and `reviews` retain versioned outcome snapshots for future XGBoost/Logistic Regression win-rate modeling and sentiment analysis.
- **Note:** No offline ML models have been trained in this phase.
