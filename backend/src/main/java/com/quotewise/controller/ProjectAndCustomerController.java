package com.quotewise.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.ai.AIProvider;
import com.quotewise.entity.*;
import com.quotewise.estimation.FeatureMatchingService;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.security.TenantAccessGuard;
import com.quotewise.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ProjectAndCustomerController {

    private final CustomerProjectRepository projectRepo;
    private final CompanyInquiryRepository inquiryRepo;
    private final ConversationRepository convRepo;
    private final MessageRepository messageRepo;
    private final CompanyRepository companyRepo;
    private final UserRepository userRepo;
    private final SavedCompanyRepository savedRepo;
    private final PricingCatalogRepository catalogRepo;
    private final PricingFeatureRepository featureRepo;
    private final ProjectRequirementRepository reqRepo;
    private final FeatureMatchRepository matchRepo;
    private final RequirementSuggestionRepository sugRepo;
    private final RequirementAnalysisRepository analysisRepo;
    private final AIProvider aiProvider;
    private final FeatureMatchingService matchingService;
    private final NotificationService notificationService;
    private final TenantAccessGuard guard;
    private final ObjectMapper objectMapper;

    public ProjectAndCustomerController(
            CustomerProjectRepository projectRepo, CompanyInquiryRepository inquiryRepo,
            ConversationRepository convRepo, MessageRepository messageRepo,
            CompanyRepository companyRepo, UserRepository userRepo,
            SavedCompanyRepository savedRepo, PricingCatalogRepository catalogRepo,
            PricingFeatureRepository featureRepo, ProjectRequirementRepository reqRepo,
            FeatureMatchRepository matchRepo, RequirementSuggestionRepository sugRepo,
            RequirementAnalysisRepository analysisRepo, AIProvider aiProvider,
            FeatureMatchingService matchingService, NotificationService notificationService,
            TenantAccessGuard guard, ObjectMapper objectMapper
    ) {
        this.projectRepo = projectRepo;
        this.inquiryRepo = inquiryRepo;
        this.convRepo = convRepo;
        this.messageRepo = messageRepo;
        this.companyRepo = companyRepo;
        this.userRepo = userRepo;
        this.savedRepo = savedRepo;
        this.catalogRepo = catalogRepo;
        this.featureRepo = featureRepo;
        this.reqRepo = reqRepo;
        this.matchRepo = matchRepo;
        this.sugRepo = sugRepo;
        this.analysisRepo = analysisRepo;
        this.aiProvider = aiProvider;
        this.matchingService = matchingService;
        this.notificationService = notificationService;
        this.guard = guard;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/projects")
    public List<CustomerProjectEntity> listMyProjects(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        return projectRepo.findByCustomerIdOrderByCreatedAtDesc(principal.userId());
    }

    @PostMapping("/projects")
    @Transactional
    public CustomerProjectEntity createProject(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        if (!"CUSTOMER".equals(principal.role())) {
            throw new QuotationValidationException("Only customers can create project briefs.");
        }
        CustomerProjectEntity p = new CustomerProjectEntity();
        p.setId("proj_" + UUID.randomUUID().toString().substring(0, 8));
        p.setCustomerId(principal.userId());
        p.setTitle(String.valueOf(body.get("title")).trim());
        p.setDescription(String.valueOf(body.get("description")).trim());
        p.setServiceCategory(String.valueOf(body.getOrDefault("serviceCategory", "E-Commerce Development")));
        p.setObjectivesJson(objectMapper.writeValueAsString(body.getOrDefault("objectives", List.of(p.getTitle()))));
        p.setTargetUsers(String.valueOf(body.getOrDefault("targetUsers", "Indian retail customers & staff")));
        p.setBudgetMin(new BigDecimal(String.valueOf(body.getOrDefault("budgetMin", "50000"))));
        p.setBudgetMax(new BigDecimal(String.valueOf(body.getOrDefault("budgetMax", "250000"))));
        p.setExpectedTimeline(String.valueOf(body.getOrDefault("expectedTimeline", "8 weeks")));
        p.setPlatformType(String.valueOf(body.getOrDefault("platformType", "Responsive Web Application")));
        p.setIntegrationsJson(objectMapper.writeValueAsString(body.getOrDefault("integrations", List.of("Razorpay"))));
        p.setHostingPreference(String.valueOf(body.getOrDefault("hostingPreference", "AWS Mumbai")));
        p.setMaintenanceNeeded(Boolean.parseBoolean(String.valueOf(body.getOrDefault("maintenanceNeeded", true))));
        p.setSecurityRequirements(String.valueOf(body.getOrDefault("securityRequirements", "HTTPS & Role-Based Access")));
        p.setCoreRequirementsJson(objectMapper.writeValueAsString(body.getOrDefault("coreRequirements", List.of())));
        p.setOptionalRequirementsJson(objectMapper.writeValueAsString(body.getOrDefault("optionalRequirements", List.of())));
        p.setStatus("OPEN");
        p.setDemo(false);
        return projectRepo.save(p);
    }

    @GetMapping("/inquiries")
    public List<Map<String, Object>> listInquiries(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        List<CompanyInquiryEntity> list = "CUSTOMER".equals(principal.role())
                ? inquiryRepo.findByCustomerIdOrderByCreatedAtDesc(principal.userId())
                : inquiryRepo.findByCompanyIdOrderByCreatedAtDesc(principal.companyId());

        return list.stream().map(inq -> {
            CustomerProjectEntity proj = projectRepo.findById(inq.getProjectId()).orElse(null);
            UserEntity cust = userRepo.findById(inq.getCustomerId()).orElse(null);
            CompanyEntity comp = companyRepo.findById(inq.getCompanyId()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("inquiry", inq);
            m.put("project", proj);
            m.put("customerName", cust != null ? cust.getName() : "Customer");
            m.put("companyName", comp != null ? comp.getName() : "Company");
            return m;
        }).toList();
    }

    @PostMapping("/inquiries")
    @Transactional
    public List<ConversationEntity> sendInquiries(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        String projectId = String.valueOf(body.get("projectId"));
        @SuppressWarnings("unchecked")
        List<String> companyIds = (List<String>) body.get("companyIds");

        CustomerProjectEntity project = projectRepo.findById(projectId)
                .orElseThrow(() -> new QuotationValidationException("Project not found."));
        guard.assertCustomerAccess(principal.userId(), project.getCustomerId());

        List<ConversationEntity> result = new ArrayList<>();
        for (String companyId : companyIds) {
            Optional<CompanyInquiryEntity> existing = inquiryRepo.findByProjectIdAndCompanyId(projectId, companyId);
            if (existing.isPresent()) {
                convRepo.findById(existing.get().getConversationId()).ifPresent(result::add);
                continue;
            }
            CompanyEntity comp = companyRepo.findById(companyId)
                    .orElseThrow(() -> new QuotationValidationException("Company not found: " + companyId));
            if (!"PUBLISHED".equalsIgnoreCase(comp.getProfileStatus())) {
                continue;
            }

            String convId = "conv_" + UUID.randomUUID().toString().substring(0, 8);
            String inqId = "inq_" + UUID.randomUUID().toString().substring(0, 8);
            Instant now = Instant.now();

            ConversationEntity conv = new ConversationEntity();
            conv.setId(convId);
            conv.setInquiryId(inqId);
            conv.setProjectId(projectId);
            conv.setCustomerId(principal.userId());
            conv.setCompanyId(companyId);
            conv.setTitle(project.getTitle() + " — " + comp.getName());
            conv.setUnreadByCompany(1);
            conv.setLastMessageAt(now);
            convRepo.save(conv);

            CompanyInquiryEntity inq = new CompanyInquiryEntity();
            inq.setId(inqId);
            inq.setProjectId(projectId);
            inq.setCustomerId(principal.userId());
            inq.setCompanyId(companyId);
            inq.setConversationId(convId);
            inq.setStatus("IN_CONVERSATION");
            inquiryRepo.save(inq);

            String introText = "Project Inquiry: \"" + project.getTitle() + "\"\n"
                    + project.getDescription() + "\nBudget: ₹" + project.getBudgetMin() + " – ₹" + project.getBudgetMax()
                    + " · Timeline: " + project.getExpectedTimeline();
            MessageEntity intro = new MessageEntity();
            intro.setId("msg_" + UUID.randomUUID().toString().substring(0, 8));
            intro.setConversationId(convId);
            intro.setSenderId(principal.userId());
            intro.setSenderName(principal.name());
            intro.setSenderType("CUSTOMER");
            intro.setContent(introText);
            messageRepo.save(intro);

            // Initial AI Analysis persisted into MySQL/PostgreSQL
            runAndPersistAiAnalysis(conv, project, List.of(intro), introText);

            // Notify Company Admin(s)
            userRepo.findByCompanyId(companyId).stream()
                    .filter(u -> "COMPANY_ADMIN".equals(u.getRole()))
                    .forEach(admin -> notificationService.notifyUser(
                            admin.getId(), companyId, "NEW_INQUIRY",
                            "New Inquiry from " + principal.name(),
                            principal.name() + " shared \"" + project.getTitle() + "\".",
                            "/company/conversations?id=" + convId
                    ));

            result.add(conv);
        }

        project.setStatus("IN_QUOTATION");
        project.setUpdatedAt(Instant.now());
        projectRepo.save(project);
        return result;
    }

    public void runAndPersistAiAnalysis(
            ConversationEntity conv,
            CustomerProjectEntity project,
            List<MessageEntity> msgs,
            String triggerMessage
    ) throws Exception {
        List<ProjectRequirementEntity> existingReqs = reqRepo.findByConversationId(conv.getId());
        AIProvider.AnalysisResult ai = aiProvider.analyzeConversation(project, msgs, existingReqs, triggerMessage);

        List<PricingFeatureEntity> catalogFeatures = catalogRepo.findByCompanyId(conv.getCompanyId())
                .map(c -> c.getActiveVersionId() == null ? List.<PricingFeatureEntity>of() : featureRepo.findByVersionId(c.getActiveVersionId()))
                .orElse(List.of());

        for (AIProvider.ExtractedDraft draft : ai.extractedRequirements()) {
            ProjectRequirementEntity req = new ProjectRequirementEntity();
            req.setId("req_" + UUID.randomUUID().toString().substring(0, 8));
            req.setConversationId(conv.getId());
            req.setProjectId(project.getId());
            req.setCompanyId(conv.getCompanyId());
            req.setFeatureName(draft.featureName());
            req.setDescription(draft.description());
            req.setComplexity(draft.complexity());
            req.setRisk(draft.risk());
            req.setDependenciesJson(objectMapper.writeValueAsString(draft.dependencies()));
            req.setOptionalFeature(draft.optionalFeature());

            FeatureMatchEntity match = matchingService.match(req.getId(), req.getFeatureName(), req.getDescription(), catalogFeatures);
            req.setStatus(match.isNeedsAdminAttention() ? "NEEDS_CLARIFICATION" : "REQUESTED");
            reqRepo.save(req);
            matchRepo.save(match);
        }

        List<RequirementSuggestionEntity> existingSugs = sugRepo.findByConversationId(conv.getId());
        Set<String> existingSugNames = new HashSet<>();
        existingSugs.forEach(s -> existingSugNames.add(s.getFeatureName().toLowerCase()));
        for (AIProvider.SuggestionDraft s : ai.suggestions()) {
            if (existingSugNames.contains(s.featureName().toLowerCase())) continue;
            RequirementSuggestionEntity se = new RequirementSuggestionEntity();
            se.setId("sug_" + UUID.randomUUID().toString().substring(0, 8));
            se.setConversationId(conv.getId());
            se.setFeatureName(s.featureName());
            se.setRationale(s.rationale());
            se.setRecommendedComplexity(s.recommendedComplexity());
            se.setRecommendedRisk(s.recommendedRisk());
            se.setDependenciesJson(objectMapper.writeValueAsString(s.dependencies()));
            sugRepo.save(se);
        }

        RequirementAnalysisEntity analysis = analysisRepo.findByConversationId(conv.getId())
                .orElseGet(() -> {
                    RequirementAnalysisEntity a = new RequirementAnalysisEntity();
                    a.setId("aia_" + UUID.randomUUID().toString().substring(0, 8));
                    a.setConversationId(conv.getId());
                    return a;
                });
        analysis.setScenario(ai.scenario());
        analysis.setSummary(ai.summary());
        analysis.setCompletenessScore(ai.completenessScore());
        analysis.setChecklistJson(objectMapper.writeValueAsString(ai.checklist()));
        analysis.setMissingInfoJson(objectMapper.writeValueAsString(ai.missingInformation()));
        analysis.setClarificationQuestionsJson(objectMapper.writeValueAsString(ai.clarificationQuestions()));
        analysis.setAmbiguitiesJson(objectMapper.writeValueAsString(ai.ambiguities()));
        analysis.setSimulated(true);
        analysis.setUpdatedAt(Instant.now());
        analysisRepo.save(analysis);

        MessageEntity aiMsg = new MessageEntity();
        aiMsg.setId("msg_" + UUID.randomUUID().toString().substring(0, 8));
        aiMsg.setConversationId(conv.getId());
        aiMsg.setSenderId("ai_assistant");
        aiMsg.setSenderName("QuoteWise AI");
        aiMsg.setSenderType("AI_ASSISTANT");
        aiMsg.setMessageType("AI_ANALYSIS");
        aiMsg.setContent(ai.replyMessage());
        aiMsg.setSimulatedAi(true);
        messageRepo.save(aiMsg);
    }

    @GetMapping("/customers/saved")
    public List<String> getSavedCompanyIds(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        return savedRepo.findByUserId(principal.userId()).stream().map(SavedCompanyEntity::getCompanyId).toList();
    }

    @PostMapping("/customers/saved/{companyId}")
    @Transactional
    public Map<String, Object> toggleSavedCompany(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @PathVariable String companyId
    ) {
        Optional<SavedCompanyEntity> existing = savedRepo.findByUserIdAndCompanyId(principal.userId(), companyId);
        if (existing.isPresent()) {
            savedRepo.delete(existing.get());
            return Map.of("saved", false);
        }
        SavedCompanyEntity sc = new SavedCompanyEntity();
        sc.setId("sc_" + UUID.randomUUID().toString().substring(0, 8));
        sc.setUserId(principal.userId());
        sc.setCompanyId(companyId);
        savedRepo.save(sc);
        return Map.of("saved", true);
    }
}
