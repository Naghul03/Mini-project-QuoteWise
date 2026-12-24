package com.quotewise.ai;

import com.quotewise.config.AiProperties;
import com.quotewise.entity.CustomerProjectEntity;
import com.quotewise.entity.MessageEntity;
import com.quotewise.entity.ProjectRequirementEntity;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class MockAIProvider implements AIProvider {

    private final AiProperties properties;

    public MockAIProvider(AiProperties properties) {
        this.properties = properties;
    }

    @Override
    public String getMode() {
        return properties.getMode();
    }

    @Override
    public AnalysisResult analyzeConversation(
            CustomerProjectEntity project,
            List<MessageEntity> messages,
            List<ProjectRequirementEntity> existingRequirements,
            String latestCustomerMessage
    ) {
        StringBuilder full = new StringBuilder();
        full.append(project.getTitle()).append(' ')
                .append(project.getDescription()).append(' ')
                .append(project.getServiceCategory()).append(' ');
        if (project.getCoreRequirementsJson() != null) full.append(project.getCoreRequirementsJson()).append(' ');
        for (MessageEntity m : messages) {
            full.append(m.getContent()).append(' ');
        }
        if (latestCustomerMessage != null) full.append(latestCustomerMessage);

        String combinedLower = full.toString().toLowerCase();
        String latestLower = (latestCustomerMessage != null && !latestCustomerMessage.isBlank()
                ? latestCustomerMessage : combinedLower).toLowerCase();

        String scenario = detectScenario(combinedLower);
        Set<String> existingNames = new HashSet<>();
        for (ProjectRequirementEntity r : existingRequirements) {
            existingNames.add(r.getFeatureName().toLowerCase());
        }

        List<ExtractedDraft> extracted = new ArrayList<>();
        List<SuggestionDraft> suggestions = new ArrayList<>();
        List<String> clarifications = new ArrayList<>();

        if ("Hospital & Clinic Management System".equals(scenario)) {
            maybeExtract(latestLower, existingNames, extracted, List.of("role", "rbac", "staff", "login"),
                    "Role-Based Access Control", "Access control for doctors, nurses, billing clerks, and admins.", "MEDIUM", "HIGH", List.of());
            maybeExtract(latestLower, existingNames, extracted, List.of("patient", "emr", "ehr", "records", "medical"),
                    "Patient Registration & Electronic Medical Records", "Patient intake, clinical history, and digital prescriptions.", "LARGE", "HIGH", List.of("Role-Based Access Control"));
            maybeExtract(latestLower, existingNames, extracted, List.of("appointment", "doctor", "schedule", "slot"),
                    "Doctor Scheduling & Appointment Booking", "OPD slot calendars and automated patient reminders.", "MEDIUM", "MEDIUM", List.of());
            maybeExtract(latestLower, existingNames, extracted, List.of("billing", "invoice", "pharmacy"),
                    "Hospital Billing & Invoicing", "Itemized clinical, lab, and GST billing.", "LARGE", "HIGH", List.of("Patient Registration & Electronic Medical Records"));

            if (!existingNames.contains("lab & diagnostic report upload portal")) {
                suggestions.add(new SuggestionDraft("Lab & Diagnostic Report Upload Portal",
                        "Allows pathology labs to attach diagnostic PDFs to patient charts.", "MEDIUM", "MEDIUM", List.of()));
            }
            clarifications.add("Do you need ABDM (Ayushman Bharat Digital Mission) compliance or multi-branch clinic support?");
        } else if ("Restaurant Ordering & POS Companion".equals(scenario)) {
            maybeExtract(latestLower, existingNames, extracted, List.of("menu", "food", "dishes"),
                    "Digital Menu & Add-on Modifiers", "Categorized menu with spice/addon modifiers.", "SMALL", "LOW", List.of());
            maybeExtract(latestLower, existingNames, extracted, List.of("order", "delivery", "cart", "pickup"),
                    "Online Food Ordering & Checkout", "Dine-in QR, takeaway, and local delivery checkout.", "MEDIUM", "MEDIUM", List.of());
            if (!existingNames.contains("qr code table ordering")) {
                suggestions.add(new SuggestionDraft("QR Code Table Ordering",
                        "Lets dine-in guests reorder seamlessly without waiting.", "SMALL", "LOW", List.of()));
            }
            clarifications.add("Do you need integration with an existing Indian POS like Petpooja or Posist?");
        } else if ("Manufacturing ERP & Workflow Automation".equals(scenario)) {
            maybeExtract(latestLower, existingNames, extracted, List.of("erp", "workflow", "approval", "automate", "manufacturing"),
                    "Workflow Automation & Approval Engine", "Multi-stage procurement and production approvals.", "LARGE", "MEDIUM", List.of());
            maybeExtract(latestLower, existingNames, extracted, List.of("tally", "zoho", "api", "integration"),
                    "Third-Party API & Tally/ERP Connectors", "Sync invoices and stock with Tally or Zoho Books.", "MEDIUM", "MEDIUM", List.of());
            if (!existingNames.contains("gst e-invoicing & tally sync")) {
                suggestions.add(new SuggestionDraft("GST E-Invoicing & Tally Sync",
                        "Automates B2B GST invoice export into accounting systems.", "MEDIUM", "LOW", List.of()));
            }
            clarifications.add("Which existing accounting or ERP tools (e.g., TallyPrime, Zoho Books, SAP) need integration?");
        } else {
            // Default: E-Commerce / Retail / Supermarket Billing
            maybeExtract(latestLower, existingNames, extracted, List.of("login", "sign", "auth", "account"),
                    "User Authentication & Customer Accounts", "Customer OTP/email sign-up, login, and profile management.", "MEDIUM", "LOW", List.of());
            maybeExtract(latestLower, existingNames, extracted, List.of("catalog", "clothing", "product", "variant", "size", "store"),
                    "Product Catalog & Variant Filtering", "Searchable catalog with size/colour attributes and stock flags.", "MEDIUM", "LOW", List.of());
            maybeExtract(latestLower, existingNames, extracted, List.of("cart", "checkout", "order", "basket"),
                    "Shopping Cart & Checkout Flow", "Persistent cart, PIN code shipping check, and order summary.", "MEDIUM", "MEDIUM", List.of("Product Catalog & Variant Filtering"));
            maybeExtract(latestLower, existingNames, extracted, List.of("payment", "razorpay", "upi", "stripe", "pay", "card"),
                    "Payment Gateway Integration", "Razorpay UPI, Cards, Netbanking & webhook reconciliation.", "MEDIUM", "HIGH", List.of("Shopping Cart & Checkout Flow"));
            maybeExtract(latestLower, existingNames, extracted, List.of("admin", "dashboard", "inventory", "billing", "gst", "supermarket"),
                    "Admin Order & Inventory Dashboard", "Back-office SKU management, GST invoicing, and order fulfillment.", "LARGE", "MEDIUM", List.of("Product Catalog & Variant Filtering"));

            if (existingRequirements.isEmpty() && extracted.isEmpty()) {
                extracted.add(new ExtractedDraft("User Authentication & Customer Accounts", "Customer registration and sign-in.", "MEDIUM", "LOW", List.of(), false));
                extracted.add(new ExtractedDraft("Product Catalog & Variant Filtering", "Searchable product catalog.", "MEDIUM", "LOW", List.of(), false));
            }
            if (!existingNames.contains("wishlist & saved items")) {
                suggestions.add(new SuggestionDraft("Wishlist & Saved Items",
                        "Increases repeat visits and retention for Indian D2C apparel buyers.", "SMALL", "LOW", List.of()));
            }
            if (!existingNames.contains("automated order tracking & whatsapp/sms alerts")) {
                suggestions.add(new SuggestionDraft("Automated Order Tracking & WhatsApp/SMS Alerts",
                        "Reduces post-order support queries via real-time dispatch alerts.", "SMALL", "LOW", List.of()));
            }
            clarifications.add("Which Indian payment providers (Razorpay UPI, Cashfree, PayU) and shipping partners (Shiprocket, Delhivery) are required?");
        }

        // Completeness checklist from actual stored project + conversation text
        boolean hasObjective = project.getDescription() != null && project.getDescription().trim().length() > 15;
        boolean hasPlatform = (project.getPlatformType() != null && !project.getPlatformType().isBlank())
                || combinedLower.matches(".*\\b(web|website|mobile|android|ios|desktop)\\b.*");
        boolean hasUsers = project.getTargetUsers() != null && !project.getTargetUsers().isBlank();
        boolean hasCore = (existingRequirements.size() + extracted.size()) >= 2;
        boolean hasIntegrations = (project.getIntegrationsJson() != null && project.getIntegrationsJson().length() > 4)
                || combinedLower.matches(".*\\b(razorpay|upi|stripe|shiprocket|tally|pos|api)\\b.*");
        boolean hasBudget = project.getBudgetMax() != null && project.getBudgetMax().doubleValue() > 0;
        boolean hasTimeline = project.getExpectedTimeline() != null && !project.getExpectedTimeline().isBlank();
        boolean hasHosting = (project.getHostingPreference() != null && !project.getHostingPreference().isBlank())
                || combinedLower.matches(".*\\b(aws|cloud|mumbai|vpc|hosting)\\b.*");
        boolean hasMaint = project.isMaintenanceNeeded() || combinedLower.contains("maintenance");
        boolean hasSecurity = (project.getSecurityRequirements() != null && !project.getSecurityRequirements().isBlank())
                || combinedLower.matches(".*\\b(ssl|https|rbac|security|pci|auth)\\b.*");

        List<ChecklistItem> checklist = List.of(
                new ChecklistItem("objective", "Project objective", hasObjective, true, project.getTitle()),
                new ChecklistItem("platformType", "Platform type", hasPlatform, true, project.getPlatformType()),
                new ChecklistItem("targetUsers", "Target users", hasUsers, true, project.getTargetUsers()),
                new ChecklistItem("coreFeatures", "Core features", hasCore, true, (existingRequirements.size() + extracted.size()) + " captured"),
                new ChecklistItem("integrations", "Integrations", hasIntegrations, false, project.getIntegrationsJson()),
                new ChecklistItem("budget", "Budget range (INR)", hasBudget, true, hasBudget ? "₹" + project.getBudgetMax() : null),
                new ChecklistItem("timeline", "Expected timeline", hasTimeline, true, project.getExpectedTimeline()),
                new ChecklistItem("hosting", "Hosting preference", hasHosting, false, project.getHostingPreference()),
                new ChecklistItem("maintenance", "Post-launch maintenance", hasMaint, false, project.isMaintenanceNeeded() ? "Requested" : null),
                new ChecklistItem("security", "Security requirements", hasSecurity, false, project.getSecurityRequirements())
        );

        long doneCount = checklist.stream().filter(ChecklistItem::completed).count();
        int score = (int) Math.round((doneCount * 100.0) / checklist.size());
        List<String> missing = checklist.stream().filter(c -> !c.completed()).map(ChecklistItem::label).toList();

        List<String> ambiguities = new ArrayList<>();
        if (!hasPlatform) ambiguities.add("Target delivery platform (Web vs Mobile) should be explicitly confirmed.");
        if (!hasIntegrations) ambiguities.add("Preferred payment gateway or shipping API is not specified yet.");

        String reply = String.format(
                "[Simulated AI — %s] Analyzed conversation for \"%s\". Extracted %d new requirement(s). Completeness score: %d%%.%s Next question: %s (Pricing is calculated strictly by company rules and approved by an administrator.)",
                scenario,
                project.getTitle(),
                extracted.size(),
                score,
                missing.isEmpty() ? " All checklist items look covered!" : " Missing: " + String.join(", ", missing.subList(0, Math.min(3, missing.size()))) + ".",
                clarifications.get(0)
        );

        String summary = String.format("Project \"%s\" (%s) — %d messages, %d extracted requirements, %d%% completeness.",
                project.getTitle(), project.getServiceCategory(), messages.size(), existingRequirements.size() + extracted.size(), score);

        return new AnalysisResult(
                scenario, reply, summary, score, checklist, missing, clarifications, ambiguities, extracted, suggestions
        );
    }

    @Override
    public List<String> assistNegotiation(String quotationNumber, double currentAmount, Double targetBudget, List<String> optionalFeatures) {
        List<String> tips = new ArrayList<>();
        if (!optionalFeatures.isEmpty()) {
            tips.add("Deferring optional add-on(s) (" + String.join(", ", optionalFeatures) + ") to Phase 2 can lower the quotation without affecting core launch.");
        }
        if (targetBudget != null && targetBudget < currentAmount) {
            tips.add(String.format("Target budget ₹%.0f is ₹%.0f below current quote ₹%.0f. Consider phased milestones or an admin-approved partner discount.",
                    targetBudget, (currentAmount - targetBudget), currentAmount));
        }
        tips.add("Note: QuoteWise AI cannot approve discounts or commit pricing. Any change requires Company Administrator approval.");
        return tips;
    }

    private String detectScenario(String text) {
        if (text.contains("hospital") || text.contains("clinic") || text.contains("emr") || text.contains("patient")) {
            return "Hospital & Clinic Management System";
        }
        if (text.contains("restaurant") || text.contains("food") || text.contains("menu")) {
            return "Restaurant Ordering & POS Companion";
        }
        if (text.contains("erp") || text.contains("manufacturing") || text.contains("workflow") || text.contains("tally")) {
            return "Manufacturing ERP & Workflow Automation";
        }
        return "E-Commerce & Retail Billing Platform";
    }

    private void maybeExtract(
            String text, Set<String> existing, List<ExtractedDraft> out,
            List<String> triggers, String name, String desc,
            String complexity, String risk, List<String> deps
    ) {
        if (existing.contains(name.toLowerCase()) || out.stream().anyMatch(e -> e.featureName().equalsIgnoreCase(name))) {
            return;
        }
        if (triggers.stream().anyMatch(text::contains)) {
            out.add(new ExtractedDraft(name, desc, complexity, risk, deps, false));
        }
    }
}
