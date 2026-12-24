package com.quotewise.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.entity.*;
import com.quotewise.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Idempotent Indian Market Demo Seeder.
 * Runs only when quotewise.demo.seed-enabled=true and never overwrites real user records.
 */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    @Value("${quotewise.demo.seed-enabled:true}")
    private boolean seedEnabled;

    @Value("${quotewise.demo.environment:development}")
    private String environment;

    private final UserRepository userRepo;
    private final CustomerProfileRepository custProfRepo;
    private final CompanyRepository companyRepo;
    private final CompanyMemberRepository memberRepo;
    private final CompanyServiceRepository serviceRepo;
    private final PortfolioProjectRepository portfolioRepo;
    private final PricingRuleRepository pricingRuleRepo;
    private final PricingCatalogRepository catalogRepo;
    private final PricingCatalogVersionRepository catalogVersionRepo;
    private final PricingFeatureRepository featureRepo;
    private final CustomerProjectRepository projectRepo;
    private final ConversationRepository convRepo;
    private final CompanyInquiryRepository inquiryRepo;
    private final MessageRepository messageRepo;
    private final ProjectRequirementRepository reqRepo;
    private final FeatureMatchRepository matchRepo;
    private final RequirementSuggestionRepository sugRepo;
    private final RequirementAnalysisRepository analysisRepo;
    private final PricingRuleSnapshotRepository snapRepo;
    private final QuotationRepository quotRepo;
    private final QuotationVersionRepository qVerRepo;
    private final QuotationItemRepository qItemRepo;
    private final QuotationApprovalRepository approvalRepo;
    private final NegotiationRepository negRepo;
    private final CounterOfferRepository offerRepo;
    private final DealRepository dealRepo;
    private final ReviewRepository reviewRepo;
    private final NotificationRepository notifRepo;
    private final SavedCompanyRepository savedRepo;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    public DemoDataSeeder(
            UserRepository userRepo, CustomerProfileRepository custProfRepo,
            CompanyRepository companyRepo, CompanyMemberRepository memberRepo,
            CompanyServiceRepository serviceRepo, PortfolioProjectRepository portfolioRepo,
            PricingRuleRepository pricingRuleRepo, PricingCatalogRepository catalogRepo,
            PricingCatalogVersionRepository catalogVersionRepo, PricingFeatureRepository featureRepo,
            CustomerProjectRepository projectRepo, ConversationRepository convRepo,
            CompanyInquiryRepository inquiryRepo, MessageRepository messageRepo,
            ProjectRequirementRepository reqRepo, FeatureMatchRepository matchRepo,
            RequirementSuggestionRepository sugRepo, RequirementAnalysisRepository analysisRepo,
            PricingRuleSnapshotRepository snapRepo, QuotationRepository quotRepo,
            QuotationVersionRepository qVerRepo, QuotationItemRepository qItemRepo,
            QuotationApprovalRepository approvalRepo, NegotiationRepository negRepo,
            CounterOfferRepository offerRepo, DealRepository dealRepo,
            ReviewRepository reviewRepo, NotificationRepository notifRepo,
            SavedCompanyRepository savedRepo, PasswordEncoder passwordEncoder,
            ObjectMapper objectMapper
    ) {
        this.userRepo = userRepo;
        this.custProfRepo = custProfRepo;
        this.companyRepo = companyRepo;
        this.memberRepo = memberRepo;
        this.serviceRepo = serviceRepo;
        this.portfolioRepo = portfolioRepo;
        this.pricingRuleRepo = pricingRuleRepo;
        this.catalogRepo = catalogRepo;
        this.catalogVersionRepo = catalogVersionRepo;
        this.featureRepo = featureRepo;
        this.projectRepo = projectRepo;
        this.convRepo = convRepo;
        this.inquiryRepo = inquiryRepo;
        this.messageRepo = messageRepo;
        this.reqRepo = reqRepo;
        this.matchRepo = matchRepo;
        this.sugRepo = sugRepo;
        this.analysisRepo = analysisRepo;
        this.snapRepo = snapRepo;
        this.quotRepo = quotRepo;
        this.qVerRepo = qVerRepo;
        this.qItemRepo = qItemRepo;
        this.approvalRepo = approvalRepo;
        this.negRepo = negRepo;
        this.offerRepo = offerRepo;
        this.dealRepo = dealRepo;
        this.reviewRepo = reviewRepo;
        this.notifRepo = notifRepo;
        this.savedRepo = savedRepo;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (!seedEnabled || "production".equalsIgnoreCase(environment)) {
            log.info("Demo seeding disabled (seedEnabled={}, env={}).", seedEnabled, environment);
            return;
        }
        if (companyRepo.existsById("demo_comp_chennai")) {
            log.info("Demo records already present; skipping idempotent seed.");
            return;
        }

        log.info("Seeding Indian marketplace demonstration records...");
        String demoHash = passwordEncoder.encode("Demo@1234");
        Instant now = Instant.now();

        // 1. Seed Users (Customers, Company Admins/Reps, Platform Admin)
        seedUser("demo_cust_1", "Ananya Ramanathan", "ananya@kaveriwear.demo", demoHash, "CUSTOMER", null, "+91 98401 22310", "Founder, Kaveri Heritage Wear");
        seedCustProfile("cp_1", "demo_cust_1", "Kaveri Heritage Wear", "Chennai", "Tamil Nadu", "600017", "+91 98401 22310");

        seedUser("demo_cust_2", "Dr. Siddharth Rao", "siddharth@apollohealth.demo", demoHash, "CUSTOMER", null, "+91 98802 44519", "Medical Director, Namma Clinic");
        seedCustProfile("cp_2", "demo_cust_2", "Namma Multispeciality Clinic", "Bengaluru", "Karnataka", "560034", "+91 98802 44519");

        seedUser("demo_cust_3", "Rohan Deshmukh", "rohan@spicejunction.demo", demoHash, "CUSTOMER", null, "+91 98220 77103", "Owner, Spice Junction");
        seedCustProfile("cp_3", "demo_cust_3", "Spice Junction Hospitality", "Pune", "Maharashtra", "411004", "+91 98220 77103");

        seedUser("demo_cadmin_1", "Karthik Subramanian", "karthik@coromandeltech.demo", demoHash, "COMPANY_ADMIN", "demo_comp_chennai", "+91 98409 11223", "Managing Director");
        seedUser("demo_crep_1", "Divya Venkatesh", "divya@coromandeltech.demo", demoHash, "COMPANY_REPRESENTATIVE", "demo_comp_chennai", "+91 98409 11224", "Solutions Architect");
        seedUser("demo_cadmin_2", "Meenakshi Iyer", "meenakshi@induscommerce.demo", demoHash, "COMPANY_ADMIN", "demo_comp_bengaluru", "+91 99001 55320", "VP Engineering");
        seedUser("demo_cadmin_3", "Pranav Kulkarni", "pranav@deccanstack.demo", demoHash, "COMPANY_ADMIN", "demo_comp_hyderabad", "+91 97010 88211", "Head of Delivery");
        seedUser("demo_padmin_1", "Aarav Menon", "admin@quotewise.in", demoHash, "PLATFORM_ADMIN", null, "+91 98450 00001", "Trust & Verification Lead");

        // 2. Seed 8 Established Indian Companies + 3 New Indian Companies
        seedCompany("demo_comp_chennai", "Coromandel Commerce Tech", "CS", "#FF6B00", "#0A0A0A",
                "Custom D2C storefronts, GST billing & scalable web portals",
                "Chennai-headquartered product studio delivering high-conversion clothing e-commerce, UPI/Razorpay checkout, and retail ERP bridges.",
                "hello@coromandeltech.demo", "+91 98409 11223", "https://coromandeltech.demo",
                "Tamil Nadu", "Chennai", "600006", "Nungambakkam High Road", "Private Limited", "33AABCC1234F1Z5",
                2018, "25-50", false, "VERIFIED", "AVAILABLE", 2,
                new BigDecimal("60000"), new BigDecimal("1200000"), new BigDecimal("4.8"), 3, 14,
                new BigDecimal("1600"), new BigDecimal("18.00"), "ecommerce",
                List.of("React", "TypeScript", "Spring Boot", "MySQL", "Razorpay"));

        seedCompany("demo_comp_bengaluru", "IndusCommerce Labs", "IC", "#0A0A0A", "#E85D04",
                "Enterprise retail, multi-warehouse inventory & UI/UX",
                "Bengaluru engineering specialists building high-volume commerce platforms, supermarket billing hubs, and automated QA pipelines.",
                "contact@induscommerce.demo", "+91 99001 55320", "https://induscommerce.demo",
                "Karnataka", "Bengaluru", "560001", "MG Road", "Private Limited", "29AADCI9821M1Z2",
                2017, "50-100", false, "VERIFIED", "AVAILABLE", 3,
                new BigDecimal("150000"), new BigDecimal("2500000"), new BigDecimal("4.9"), 2, 19,
                new BigDecimal("2100"), new BigDecimal("18.00"), "ecommerce",
                List.of("React", "Java Spring Boot", "PostgreSQL", "AWS", "Razorpay"));

        seedCompany("demo_comp_hyderabad", "Deccan MedCore Systems", "DM", "#151515", "#0A0A0A",
                "ABDM-ready hospital management, EMR & clinic billing",
                "Hyderabad healthcare software engineers delivering hospital management systems, doctor scheduling, lab uploads, and pharmacy billing.",
                "solutions@deccanmedcore.demo", "+91 97010 88211", "https://deccanmedcore.demo",
                "Telangana", "Hyderabad", "500081", "HITEC City", "Private Limited", "36AABCD4411K1Z9",
                2016, "40-80", false, "VERIFIED", "LIMITED", 5,
                new BigDecimal("250000"), new BigDecimal("3500000"), new BigDecimal("4.8"), 2, 16,
                new BigDecimal("2200"), new BigDecimal("18.00"), "healthcare",
                List.of("Java Spring Boot", "React", "HL7 FHIR", "PostgreSQL", "AWS"));

        seedCompany("demo_comp_coimbatore", "Kongu Agile Works", "KA", "#E85D04", "#0A0A0A",
                "Cost-effective e-commerce, GST billing & mobile apps",
                "Coimbatore agile engineering partner helping Indian textile, apparel, and retail SMBs launch fast online stores and billing suites.",
                "deals@konguagile.demo", "+91 98422 33410", "https://konguagile.demo",
                "Tamil Nadu", "Coimbatore", "641018", "Race Course Road", "LLP", null,
                2020, "15-30", false, "VERIFIED", "AVAILABLE", 2,
                new BigDecimal("40000"), new BigDecimal("700000"), new BigDecimal("4.6"), 2, 11,
                new BigDecimal("1100"), new BigDecimal("18.00"), "ecommerce",
                List.of("React", "React Native", "Spring Boot", "MySQL", "Razorpay"));

        seedCompany("demo_comp_pune", "Sahyadri Mobile Studio", "SM", "#FF6B00", "#151515",
                "Restaurant ordering apps, QR menus & hyperlocal delivery",
                "Pune mobile app studio specializing in iOS & Android food ordering, POS integration, and kitchen display systems.",
                "hello@sahyadrimobile.demo", "+91 98230 66412", "https://sahyadrimobile.demo",
                "Maharashtra", "Pune", "411001", "Camp Area", "Private Limited", null,
                2021, "15-25", false, "VERIFIED", "AVAILABLE", 3,
                new BigDecimal("80000"), new BigDecimal("950000"), new BigDecimal("4.7"), 1, 9,
                new BigDecimal("1450"), new BigDecimal("18.00"), "mobile",
                List.of("React Native", "Flutter", "Node.js", "Firebase", "UPI"));

        seedCompany("demo_comp_mumbai", "Gateway Automation Labs", "GA", "#0A0A0A", "#151515",
                "Manufacturing ERP, Tally sync & workflow automation",
                "Mumbai systems team automating purchase approvals, Tally/Zoho sync, and executive KPI reporting for Indian enterprises.",
                "team@gatewayauto.demo", "+91 98201 71900", "https://gatewayauto.demo",
                "Maharashtra", "Mumbai", "400051", "BKC", "Private Limited", "27AABCG5521Q1Z1",
                2018, "35-60", false, "VERIFIED", "AVAILABLE", 4,
                new BigDecimal("120000"), new BigDecimal("2200000"), new BigDecimal("4.7"), 1, 13,
                new BigDecimal("1950"), new BigDecimal("18.00"), "automation",
                List.of("Spring Boot", "Python", "React", "PostgreSQL", "Docker"));

        seedCompany("demo_comp_kochi", "Malabar Pixel Craft", "MP", "#FF6B00", "#0A0A0A",
                "Design-led web portals & D2C brand experiences",
                "Kochi UI/UX and React engineering studio crafting responsive brand portals and boutique shopping experiences.",
                "studio@malabarpixel.demo", "+91 98470 55102", "https://malabarpixel.demo",
                "Kerala", "Kochi", "682030", "Infopark Kakkanad", "LLP", null,
                2020, "10-25", false, "VERIFIED", "LIMITED", 5,
                new BigDecimal("70000"), new BigDecimal("850000"), new BigDecimal("4.5"), 1, 8,
                new BigDecimal("1400"), new BigDecimal("18.00"), "ecommerce",
                List.of("Figma", "React", "TypeScript", "Tailwind CSS"));

        seedCompany("demo_comp_delhi", "Yamuna CloudForge", "YC", "#151515", "#0A0A0A",
                "Cloud-native enterprise backends & DevSecOps",
                "New Delhi enterprise architects delivering multi-tenant Java Spring Boot platforms, Kubernetes clusters, and cloud migrations.",
                "enterprise@yamunacloud.demo", "+91 98110 90231", "https://yamunacloud.demo",
                "Delhi", "New Delhi", "110001", "Connaught Place", "Private Limited", "07AABCY7731P1Z8",
                2015, "80-150", false, "VERIFIED", "BOOKED", 12,
                new BigDecimal("400000"), new BigDecimal("5000000"), new BigDecimal("4.8"), 1, 22,
                new BigDecimal("2600"), new BigDecimal("18.00"), "automation",
                List.of("Java", "Spring Boot", "Kubernetes", "AWS", "MySQL"));

        // 3 Newly Registered Indian Companies (NO fabricated ratings!)
        seedCompany("demo_new_madurai", "Vaigai Spark Studio", "VS", "#FF6B00", "#0A0A0A",
                "Fresh web & e-commerce sprints for Tamil Nadu brands",
                "Newly registered engineering collective building fast mobile-first e-commerce storefronts and inventory tools.",
                "hi@vaigaispark.demo", "+91 98421 10922", "https://vaigaispark.demo",
                "Tamil Nadu", "Madurai", "625001", "Anna Nagar", "Proprietorship", null,
                2025, "5-10", true, "VERIFIED", "AVAILABLE", 2,
                new BigDecimal("30000"), new BigDecimal("450000"), null, 0, 0,
                new BigDecimal("1050"), new BigDecimal("0.00"), "ecommerce",
                List.of("React", "TypeScript", "Tailwind CSS", "Razorpay"));

        seedCompany("demo_new_ahmedabad", "Sabarmati HealthFlow", "SH", "#151515", "#E85D04",
                "Lightweight clinic booking & patient intake portals",
                "New health-tech startup delivering OPD scheduling and digital prescription tools for clinics.",
                "hello@sabarmatihealth.demo", "+91 98250 44190", "https://sabarmatihealth.demo",
                "Gujarat", "Ahmedabad", "380015", "SG Highway", "Private Limited", null,
                2025, "8-15", true, "VERIFICATION_PENDING", "AVAILABLE", 4,
                new BigDecimal("75000"), new BigDecimal("800000"), null, 0, 0,
                new BigDecimal("1500"), new BigDecimal("18.00"), "healthcare",
                List.of("React", "Spring Boot", "MySQL"));

        seedCompany("demo_new_gurugram", "Aravalli FlowWorks", "AF", "#0A0A0A", "#FF6B00",
                "Lean WhatsApp, CRM & approval workflow automation",
                "Newly registered automation studio connecting spreadsheets, CRMs, and GST invoicing workflows.",
                "ops@aravalliflow.demo", "+91 98104 66210", "https://aravalliflow.demo",
                "Haryana", "Gurugram", "122002", "Cyber City", "LLP", null,
                2025, "6-12", true, "VERIFIED", "AVAILABLE", 3,
                new BigDecimal("45000"), new BigDecimal("600000"), null, 0, 0,
                new BigDecimal("1350"), new BigDecimal("18.00"), "automation",
                List.of("TypeScript", "Node.js", "Python", "React"));

        // Link company members
        seedMember("cm_1", "demo_comp_chennai", "demo_cadmin_1", "COMPANY_ADMIN", "Managing Director");
        seedMember("cm_2", "demo_comp_chennai", "demo_crep_1", "COMPANY_REPRESENTATIVE", "Solutions Architect");
        seedMember("cm_3", "demo_comp_bengaluru", "demo_cadmin_2", "COMPANY_ADMIN", "VP Engineering");
        seedMember("cm_4", "demo_comp_hyderabad", "demo_cadmin_3", "COMPANY_ADMIN", "Head of Delivery");

        // 3. Seed Projects, Inquiries, Conversations, Requirements, Quotations, Negotiations, Completed Deals, Reviews
        CustomerProjectEntity proj1 = new CustomerProjectEntity();
        proj1.setId("demo_proj_1");
        proj1.setCustomerId("demo_cust_1");
        proj1.setTitle("Kaveri Heritage Clothing E-Commerce Store");
        proj1.setDescription("Need an Indian e-commerce website for our ethnic clothing store with size/colour variants, UPI/Razorpay checkout, GST invoice generation, and an admin order dashboard.");
        proj1.setServiceCategory("E-Commerce Development");
        proj1.setObjectivesJson(objectMapper.writeValueAsString(List.of("Launch D2C apparel storefront", "Accept UPI, cards & netbanking via Razorpay")));
        proj1.setTargetUsers("Retail shoppers across India and 4 store managers");
        proj1.setBudgetMin(new BigDecimal("150000"));
        proj1.setBudgetMax(new BigDecimal("350000"));
        proj1.setExpectedTimeline("8-10 weeks");
        proj1.setPlatformType("Responsive Web Application");
        proj1.setIntegrationsJson(objectMapper.writeValueAsString(List.of("Razorpay", "Shiprocket")));
        proj1.setHostingPreference("AWS Mumbai (ap-south-1)");
        proj1.setMaintenanceNeeded(true);
        proj1.setSecurityRequirements("HTTPS, PCI-compliant Razorpay checkout, role-based admin");
        proj1.setCoreRequirementsJson(objectMapper.writeValueAsString(List.of("User Authentication & Customer Accounts", "Product Catalog & Variant Filtering", "Shopping Cart & Checkout Flow", "Payment Gateway Integration", "Admin Order & Inventory Dashboard")));
        proj1.setOptionalRequirementsJson(objectMapper.writeValueAsString(List.of("Wishlist & Saved Items")));
        proj1.setStatus("IN_QUOTATION");
        proj1.setDemo(true);
        projectRepo.save(proj1);

        CustomerProjectEntity projDone = new CustomerProjectEntity();
        projDone.setId("demo_proj_done");
        projDone.setCustomerId("demo_cust_1");
        projDone.setTitle("Kaveri Festive Lookbook Microsite");
        projDone.setDescription("Completed seasonal editorial microsite with waitlist capture.");
        projDone.setServiceCategory("UI/UX Design");
        projDone.setBudgetMin(new BigDecimal("60000"));
        projDone.setBudgetMax(new BigDecimal("100000"));
        projDone.setExpectedTimeline("4 weeks");
        projDone.setPlatformType("Web");
        projDone.setStatus("COMPLETED");
        projDone.setDemo(true);
        projectRepo.save(projDone);

        // Conversation 1 (Chennai) + Conversation 2 (Bengaluru)
        seedConversation("demo_conv_1", "demo_inq_1", "demo_proj_1", "demo_cust_1", "demo_comp_chennai",
                "Kaveri Heritage Store — Coromandel Commerce Tech", true, "NEGOTIATING", now);
        seedConversation("demo_conv_2", "demo_inq_2", "demo_proj_1", "demo_cust_1", "demo_comp_bengaluru",
                "Kaveri Heritage Store — IndusCommerce Labs", true, "QUOTATION_SENT", now);

        seedMessage("demo_msg_1", "demo_conv_1", "demo_cust_1", "Ananya Ramanathan", "CUSTOMER",
                "Vanakkam Coromandel team! We need an e-commerce website for our clothing store with size/colour variants, Razorpay UPI checkout, and an admin order dashboard.", false);
        seedMessage("demo_msg_2", "demo_conv_1", "ai_assistant", "QuoteWise AI", "AI_ASSISTANT",
                "[Simulated AI — E-Commerce Storefront] Extracted 5 core requirements and suggested Wishlist & Saved Items as an optional add-on. Completeness: 100%.", true);
        seedMessage("demo_msg_3", "demo_conv_1", "demo_cadmin_1", "Karthik Subramanian", "COMPANY",
                "Namaste Ananya! We matched your scope to our active catalog and sent approved quotation QW-2026-2041.", false);

        // Seed Quotations (1 under negotiation with Chennai, 1 sent from Bengaluru, 1 completed historical)
        seedSampleQuotation("demo_quot_1", "QW-2026-2041", "demo_inq_1", "demo_proj_1", "demo_cust_1", "demo_comp_chennai", "demo_conv_1",
                "Kaveri Heritage Clothing E-Commerce Store", "UNDER_NEGOTIATION", new BigDecimal("1600"), new BigDecimal("5"), new BigDecimal("18"), "Karthik Subramanian");
        seedSampleQuotation("demo_quot_2", "QW-2026-2042", "demo_inq_2", "demo_proj_1", "demo_cust_1", "demo_comp_bengaluru", "demo_conv_2",
                "Kaveri Heritage Clothing E-Commerce Store", "SENT_TO_CUSTOMER", new BigDecimal("2100"), new BigDecimal("0"), new BigDecimal("18"), "Meenakshi Iyer");

        // Negotiation on demo_quot_1
        NegotiationEntity neg = new NegotiationEntity();
        neg.setId("demo_neg_1");
        neg.setQuotationId("demo_quot_1");
        neg.setInquiryId("demo_inq_1");
        neg.setCustomerId("demo_cust_1");
        neg.setCompanyId("demo_comp_chennai");
        neg.setStatus("OPEN");
        negRepo.save(neg);

        CounterOfferEntity co = new CounterOfferEntity();
        co.setId("demo_co_1");
        co.setNegotiationId("demo_neg_1");
        co.setQuotationId("demo_quot_1");
        co.setVersionId("demo_quot_1_v1");
        co.setSenderRole("CUSTOMER");
        co.setSenderId("demo_cust_1");
        co.setSenderName("Ananya Ramanathan");
        co.setProposedBudget(new BigDecimal("195000.00"));
        co.setRequestedDiscountPercent(new BigDecimal("8.00"));
        co.setRequestedTimeline("8 weeks");
        co.setMessage("Can we target ₹1,95,000 by moving Wishlist to Phase 2 or extending an 8% partner discount?");
        co.setStatus("PENDING");
        offerRepo.save(co);

        // Completed Demo Deals & Verified Demo Reviews
        DealEntity deal1 = new DealEntity();
        deal1.setId("demo_deal_1");
        deal1.setQuotationId("demo_quot_hist_1");
        deal1.setAcceptedVersionId("demo_qv_hist_1");
        deal1.setAcceptedVersionNumber(1);
        deal1.setInquiryId("demo_inq_hist_1");
        deal1.setProjectId("demo_proj_done");
        deal1.setCustomerId("demo_cust_1");
        deal1.setCompanyId("demo_comp_chennai");
        deal1.setProjectTitle("Kaveri Festive Lookbook Microsite");
        deal1.setAgreedAmount(new BigDecimal("82600.00"));
        deal1.setCurrency("INR");
        deal1.setAgreedTimeline("4 weeks");
        deal1.setLifecycleStatus("COMPLETED");
        deal1.setDemo(true);
        deal1.setCompletedAt(now);
        dealRepo.save(deal1);

        DealEntity deal2 = new DealEntity();
        deal2.setId("demo_deal_2");
        deal2.setQuotationId("demo_quot_hist_2");
        deal2.setAcceptedVersionId("demo_qv_hist_2");
        deal2.setAcceptedVersionNumber(1);
        deal2.setInquiryId("demo_inq_hist_2");
        deal2.setProjectId("demo_proj_done");
        deal2.setCustomerId("demo_cust_3");
        deal2.setCompanyId("demo_comp_chennai");
        deal2.setProjectTitle("Spice Junction Catering Portal");
        deal2.setAgreedAmount(new BigDecimal("112000.00"));
        deal2.setCurrency("INR");
        deal2.setAgreedTimeline("5 weeks");
        deal2.setLifecycleStatus("COMPLETED");
        deal2.setDemo(true);
        deal2.setCompletedAt(now);
        dealRepo.save(deal2);

        ReviewEntity rev1 = new ReviewEntity();
        rev1.setId("demo_rev_1");
        rev1.setDealId("demo_deal_2");
        rev1.setCompanyId("demo_comp_chennai");
        rev1.setCustomerId("demo_cust_3");
        rev1.setCustomerName("Rohan Deshmukh");
        rev1.setProjectTitle("Spice Junction Catering Portal");
        rev1.setOverallRating(new BigDecimal("4.80"));
        rev1.setQualityOfWork(new BigDecimal("5.00"));
        rev1.setCommunication(new BigDecimal("5.00"));
        rev1.setPricingTransparency(new BigDecimal("5.00"));
        rev1.setTimelyDelivery(new BigDecimal("4.00"));
        rev1.setCustomerSupport(new BigDecimal("5.00"));
        rev1.setComment("Every feature hour and GST line item was clear upfront. Zero surprise charges.");
        rev1.setDemo(true);
        reviewRepo.save(rev1);

        // Notifications
        NotificationEntity n1 = new NotificationEntity();
        n1.setId("demo_notif_1");
        n1.setUserId("demo_cust_1");
        n1.setType("COMPLETION_CONFIRMATION");
        n1.setTitle("Leave a Verified Review");
        n1.setMessage("Kaveri Festive Lookbook Microsite is Completed. Share your review for Coromandel Commerce Tech.");
        n1.setLinkPath("/customer/reviews");
        notifRepo.save(n1);

        NotificationEntity n2 = new NotificationEntity();
        n2.setId("demo_notif_2");
        n2.setUserId("demo_cadmin_1");
        n2.setCompanyId("demo_comp_chennai");
        n2.setType("COUNTEROFFER_RECEIVED");
        n2.setTitle("Counteroffer Received from Ananya Ramanathan");
        n2.setMessage("Ananya proposed ₹1,95,000 for QW-2026-2041.");
        n2.setLinkPath("/company/negotiations");
        notifRepo.save(n2);

        SavedCompanyEntity sc = new SavedCompanyEntity();
        sc.setId("demo_sc_1");
        sc.setUserId("demo_cust_1");
        sc.setCompanyId("demo_comp_chennai");
        savedRepo.save(sc);

        log.info("Indian demo dataset seeded successfully.");
    }

    private void seedUser(String id, String name, String email, String hash, String role, String companyId, String phone, String title) {
        UserEntity u = new UserEntity();
        u.setId(id);
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(hash);
        u.setRole(role);
        u.setCompanyId(companyId);
        u.setPhoneNumber(phone);
        u.setTitle(title);
        u.setDemo(true);
        userRepo.save(u);
    }

    private void seedCustProfile(String id, String userId, String biz, String city, String state, String pin, String phone) {
        CustomerProfileEntity p = new CustomerProfileEntity();
        p.setId(id);
        p.setUserId(userId);
        p.setBusinessName(biz);
        p.setCity(city);
        p.setState(state);
        p.setPinCode(pin);
        p.setPhoneNumber(phone);
        custProfRepo.save(p);
    }

    private void seedMember(String id, String companyId, String userId, String role, String title) {
        CompanyMemberEntity m = new CompanyMemberEntity();
        m.setId(id);
        m.setCompanyId(companyId);
        m.setUserId(userId);
        m.setRole(role);
        m.setTitle(title);
        memberRepo.save(m);
    }

    private void seedCompany(
            String id, String name, String logoText, String logoColor, String bannerAccent,
            String tagline, String description, String email, String phone, String website,
            String state, String city, String pin, String addr, String bizType, String gstin,
            int yearEst, String teamSize, boolean isNew, String verificationStatus,
            String availability, int avgRespHours, BigDecimal minBudget, BigDecimal maxBudget,
            BigDecimal avgRating, int revCount, int completedDeals,
            BigDecimal hourlyRate, BigDecimal gstPercent, String variant, List<String> techs
    ) throws Exception {
        CompanyEntity c = new CompanyEntity();
        c.setId(id);
        c.setName(name);
        c.setLogoText(logoText);
        c.setLogoColor(logoColor);
        c.setBannerAccent(bannerAccent);
        c.setTagline(tagline);
        c.setDescription(description);
        c.setBusinessEmail(email);
        c.setPhoneNumber(phone);
        c.setWebsite(website);
        c.setState(state);
        c.setCity(city);
        c.setPinCode(pin);
        c.setBusinessAddress(addr);
        c.setBusinessType(bizType);
        c.setGstin(gstin);
        c.setSupportsRemote(true);
        c.setYearEstablished(yearEst);
        c.setTeamSize(teamSize);
        c.setProfileStatus("PUBLISHED");
        c.setVerificationStatus(verificationStatus);
        c.setNewCompany(isNew);
        c.setDemo(true);
        c.setAvailability(availability);
        c.setAvgResponseHours(avgRespHours);
        c.setMinProjectBudget(minBudget);
        c.setMaxProjectBudget(maxBudget);
        c.setTechnologiesJson(objectMapper.writeValueAsString(techs));
        c.setAverageRating(avgRating);
        c.setReviewCount(revCount);
        c.setCompletedDealsCount(completedDeals);
        c.setPublishedAt(Instant.now());
        companyRepo.save(c);

        // Services
        CompanyServiceEntity s = new CompanyServiceEntity();
        s.setId("srv_" + id);
        s.setCompanyId(id);
        if ("healthcare".equals(variant)) {
            s.setName("Hospital & Clinic Management Platforms");
            s.setCategory("Enterprise Software");
            s.setDescription("Patient EMR, doctor scheduling, billing & ABDM compliance.");
            s.setTagsJson(objectMapper.writeValueAsString(List.of("hospital", "clinic", "patient", "emr", "billing", "healthcare")));
        } else if ("mobile".equals(variant)) {
            s.setName("Restaurant Ordering & Mobile Applications");
            s.setCategory("Mobile Application Development");
            s.setDescription("iOS/Android food ordering, QR dining, and kitchen display.");
            s.setTagsJson(objectMapper.writeValueAsString(List.of("restaurant", "mobile", "food", "ordering", "android", "ios")));
        } else if ("automation".equals(variant)) {
            s.setName("Manufacturing ERP & Workflow Automation");
            s.setCategory("Business Automation");
            s.setDescription("Approval pipelines, Tally/Zoho connectors, and operational dashboards.");
            s.setTagsJson(objectMapper.writeValueAsString(List.of("erp", "manufacturing", "automate", "workflow", "tally", "automation")));
        } else {
            s.setName("Custom E-Commerce & Supermarket Billing");
            s.setCategory("E-Commerce Development");
            s.setDescription("D2C clothing stores, Razorpay UPI checkout, GST invoicing & POS.");
            s.setTagsJson(objectMapper.writeValueAsString(List.of("ecommerce", "clothing", "store", "supermarket", "billing", "razorpay", "web")));
        }
        serviceRepo.save(s);

        // Portfolio for established companies
        if (!isNew) {
            PortfolioProjectEntity pp = new PortfolioProjectEntity();
            pp.setId("port_" + id);
            pp.setCompanyId(id);
            pp.setName(name + " Flagship Deployment");
            pp.setDescription("Production rollout serving Indian enterprise & retail customers.");
            pp.setTechnologiesJson(objectMapper.writeValueAsString(techs));
            pp.setCategory(s.getCategory());
            pp.setProjectYear(2025);
            portfolioRepo.save(pp);
        }

        // Pricing Rule
        PricingRuleEntity pr = new PricingRuleEntity();
        pr.setId("pr_" + id);
        pr.setCompanyId(id);
        pr.setCurrency("INR");
        pr.setDefaultHourlyRate(hourlyRate);
        pr.setTaxPercent(gstPercent);
        pr.setGstRegistrationInfo(gstin != null ? "GSTIN " + gstin : "Unregistered / Exempt");
        pr.setPricingPolicyNotes("INR modular pricing. Max 12% partner discount.");
        pr.setShowPublicPricing(true);
        pricingRuleRepo.save(pr);

        // Catalog + v1 + Features
        PricingCatalogEntity cat = new PricingCatalogEntity();
        cat.setId("cat_" + id);
        cat.setCompanyId(id);
        String verId = "ver_" + id + "_1";
        cat.setActiveVersionId(verId);
        catalogRepo.save(cat);

        PricingCatalogVersionEntity ver = new PricingCatalogVersionEntity();
        ver.setId(verId);
        ver.setCatalogId(cat.getId());
        ver.setVersionNumber(1);
        ver.setStatus("ACTIVE");
        ver.setSourceFileName(id + "_catalog_inr_v1.xlsx");
        ver.setImportSummary("Seeded Indian INR catalog");
        ver.setCreatedBy("Demo Seeder");
        ver.setActivatedAt(Instant.now());
        catalogVersionRepo.save(ver);

        seedCatalogFeatures(verId, hourlyRate, variant);
    }

    private void seedCatalogFeatures(String versionId, BigDecimal rate, String variant) throws Exception {
        if ("healthcare".equals(variant)) {
            addFeature(versionId, "HC-001", "Role-Based Access Control", "Security", "Doctor, nurse, billing and admin permissions.", List.of("rbac", "role", "login", "security"), "FEATURE_BASED", null, new BigDecimal("24"), rate, true);
            addFeature(versionId, "HC-002", "Patient Registration & Electronic Medical Records", "Clinical", "Patient intake, vitals, and EMR visit charts.", List.of("patient", "emr", "ehr", "hospital", "medical"), "FEATURE_BASED", null, new BigDecimal("44"), rate, true);
            addFeature(versionId, "HC-003", "Doctor Scheduling & Appointment Booking", "Scheduling", "OPD slot calendars and SMS reminders.", List.of("appointment", "doctor", "schedule"), "FIXED", rate.multiply(new BigDecimal("26")), new BigDecimal("26"), rate, true);
            addFeature(versionId, "HC-004", "Hospital Billing & Invoicing", "Finance", "GST-compliant itemized clinical billing.", List.of("billing", "invoice", "payment"), "FEATURE_BASED", null, new BigDecimal("32"), rate, true);
            return;
        }
        addFeature(versionId, "EC-001", "User Authentication & Customer Accounts", "Security", "OTP/email sign-up, login, and customer profile.", List.of("login", "auth", "account", "sign in"), "FEATURE_BASED", null, new BigDecimal("16"), rate, true);
        addFeature(versionId, "EC-002", "Product Catalog & Variant Filtering", "E-Commerce", "Clothing size/colour variants, categories & search.", List.of("catalog", "clothing", "products", "variants", "filter"), "FEATURE_BASED", null, new BigDecimal("28"), rate, true);
        addFeature(versionId, "EC-003", "Shopping Cart & Checkout Flow", "E-Commerce", "Cart, shipping PIN check, and order summary.", List.of("cart", "checkout", "order"), "FEATURE_BASED", null, new BigDecimal("24"), rate, true);
        addFeature(versionId, "EC-004", "Payment Gateway Integration", "Payments", "Razorpay UPI, Cards, Netbanking & webhooks.", List.of("payment", "razorpay", "upi", "stripe", "card"), "FIXED", rate.multiply(new BigDecimal("22")), new BigDecimal("22"), rate, true);
        addFeature(versionId, "EC-005", "Admin Order & Inventory Dashboard", "Operations", "GST invoice export, SKU stock & fulfillment.", List.of("admin", "dashboard", "inventory", "billing"), "FEATURE_BASED", null, new BigDecimal("30"), rate, true);
        addFeature(versionId, "EC-006", "Wishlist & Saved Items", "Engagement", "Customer favorites list.", List.of("wishlist", "saved"), "HOURLY", null, new BigDecimal("10"), rate, false);
    }

    private void addFeature(String versionId, String code, String name, String cat, String desc, List<String> keywords, String method, BigDecimal fixed, BigDecimal hours, BigDecimal rate, boolean req) throws Exception {
        PricingFeatureEntity f = new PricingFeatureEntity();
        f.setId(versionId + "_" + code);
        f.setVersionId(versionId);
        f.setFeatureCode(code);
        f.setName(name);
        f.setCategory(cat);
        f.setDescription(desc);
        f.setKeywordsJson(objectMapper.writeValueAsString(keywords));
        f.setAliasesJson("[]");
        f.setPricingMethod(method);
        f.setFixedPrice(fixed);
        f.setBaseHours(hours);
        f.setHourlyRate(rate);
        f.setOptional(!req);
        f.setRequired(req);
        f.setActive(true);
        featureRepo.save(f);
    }

    private void seedConversation(String convId, String inqId, String projId, String custId, String compId, String title, boolean confirmed, String inqStatus, Instant now) {
        ConversationEntity conv = new ConversationEntity();
        conv.setId(convId);
        conv.setInquiryId(inqId);
        conv.setProjectId(projId);
        conv.setCustomerId(custId);
        conv.setCompanyId(compId);
        conv.setTitle(title);
        conv.setScopeConfirmedByCustomer(confirmed);
        conv.setLastMessageAt(now);
        convRepo.save(conv);

        CompanyInquiryEntity inq = new CompanyInquiryEntity();
        inq.setId(inqId);
        inq.setProjectId(projId);
        inq.setCustomerId(custId);
        inq.setCompanyId(compId);
        inq.setConversationId(convId);
        inq.setStatus(inqStatus);
        inq.setDemo(true);
        inquiryRepo.save(inq);
    }

    private void seedMessage(String id, String convId, String senderId, String senderName, String senderType, String content, boolean ai) {
        MessageEntity m = new MessageEntity();
        m.setId(id);
        m.setConversationId(convId);
        m.setSenderId(senderId);
        m.setSenderName(senderName);
        m.setSenderType(senderType);
        m.setContent(content);
        m.setSimulatedAi(ai);
        messageRepo.save(m);
    }

    private void seedSampleQuotation(String qId, String qNum, String inqId, String projId, String custId, String compId, String convId, String title, String status, BigDecimal rate, BigDecimal discPct, BigDecimal taxPct, String createdBy) throws Exception {
        PricingRuleSnapshotEntity snap = new PricingRuleSnapshotEntity();
        snap.setId("snap_" + qId);
        snap.setCompanyId(compId);
        snap.setCurrency("INR");
        snap.setDefaultHourlyRate(rate);
        snap.setSmallMultiplier(new BigDecimal("0.750"));
        snap.setMediumMultiplier(new BigDecimal("1.000"));
        snap.setLargeMultiplier(new BigDecimal("1.500"));
        snap.setLowRiskMultiplier(new BigDecimal("1.000"));
        snap.setMediumRiskMultiplier(new BigDecimal("1.150"));
        snap.setHighRiskMultiplier(new BigDecimal("1.300"));
        snap.setMaxDiscountPercent(new BigDecimal("12.00"));
        snap.setTaxPercent(taxPct);
        snapRepo.save(snap);

        BigDecimal subtotal = rate.multiply(new BigDecimal("120")).setScale(2);
        BigDecimal discAmt = subtotal.multiply(discPct).divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP);
        BigDecimal taxable = subtotal.subtract(discAmt);
        BigDecimal taxAmt = taxable.multiply(taxPct).divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP);
        BigDecimal finalAmt = taxable.add(taxAmt);

        String verId = qId + "_v1";
        QuotationEntity q = new QuotationEntity();
        q.setId(qId);
        q.setQuotationNumber(qNum);
        q.setInquiryId(inqId);
        q.setProjectId(projId);
        q.setCustomerId(custId);
        q.setCompanyId(compId);
        q.setConversationId(convId);
        q.setProjectTitle(title);
        q.setProjectScope("Responsive apparel e-commerce storefront with Razorpay UPI & admin dashboard.");
        q.setCurrentVersionId(verId);
        q.setStatus(status);
        q.setDemo(true);
        quotRepo.save(q);

        QuotationVersionEntity v = new QuotationVersionEntity();
        v.setId(verId);
        v.setQuotationId(qId);
        v.setVersionNumber(1);
        v.setStatus(status);
        v.setSnapshotId(snap.getId());
        v.setTotalHours(new BigDecimal("120.00"));
        v.setSubtotal(subtotal);
        v.setDiscountPercent(discPct);
        v.setDiscountAmount(discAmt);
        v.setTaxPercent(taxPct);
        v.setTaxAmount(taxAmt);
        v.setFinalAmount(finalAmt);
        v.setAssumptionsJson(objectMapper.writeValueAsString(List.of("Merchant Razorpay KYC provided before Sprint 2")));
        v.setExclusionsJson(objectMapper.writeValueAsString(List.of("Third-party SMS DLT registration fees")));
        v.setEstimatedDeliveryTimeline("9 weeks");
        v.setPaymentTerms("30% advance, 40% staging UAT, 30% go-live");
        v.setValidityDate("2027-01-31");
        v.setMaintenanceTerms("30 days post-launch warranty");
        v.setSupportTerms("IST business hours support");
        v.setChangeSummary("Initial approved quotation");
        v.setCreatedBy(createdBy);
        qVerRepo.save(v);

        QuotationItemEntity item1 = new QuotationItemEntity();
        item1.setId("qi_" + qId + "_1");
        item1.setVersionId(verId);
        item1.setFeatureName("Core E-Commerce Storefront & Checkout");
        item1.setPricingMethod("FEATURE_BASED");
        item1.setComplexity("MEDIUM");
        item1.setRisk("LOW");
        item1.setBaseHours(new BigDecimal("110.00"));
        item1.setEstimatedHours(new BigDecimal("110.00"));
        item1.setHourlyRate(rate);
        item1.setUnitPrice(rate.multiply(new BigDecimal("110")));
        item1.setLineTotal(rate.multiply(new BigDecimal("110")));
        item1.setIncluded(true);
        qItemRepo.save(item1);

        QuotationItemEntity item2 = new QuotationItemEntity();
        item2.setId("qi_" + qId + "_2");
        item2.setVersionId(verId);
        item2.setFeatureName("Wishlist & Saved Items");
        item2.setPricingMethod("HOURLY");
        item2.setComplexity("SMALL");
        item2.setRisk("LOW");
        item2.setBaseHours(new BigDecimal("10.00"));
        item2.setEstimatedHours(new BigDecimal("10.00"));
        item2.setHourlyRate(rate);
        item2.setUnitPrice(rate.multiply(new BigDecimal("10")));
        item2.setLineTotal(rate.multiply(new BigDecimal("10")));
        item2.setOptionalItem(true);
        item2.setIncluded(true);
        qItemRepo.save(item2);
    }
}
