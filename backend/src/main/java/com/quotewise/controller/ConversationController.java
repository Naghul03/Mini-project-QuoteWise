package com.quotewise.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.entity.*;
import com.quotewise.estimation.FeatureMatchingService;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.exception.TenantAccessDeniedException;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.service.NotificationService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ConversationController {

    private final ConversationRepository convRepo;
    private final MessageRepository messageRepo;
    private final CustomerProjectRepository projectRepo;
    private final ProjectRequirementRepository reqRepo;
    private final FeatureMatchRepository matchRepo;
    private final RequirementSuggestionRepository sugRepo;
    private final RequirementAnalysisRepository analysisRepo;
    private final PricingCatalogRepository catalogRepo;
    private final PricingFeatureRepository featureRepo;
    private final AIClassificationFeedbackRepository aiFeedbackRepo;
    private final AuditLogRepository auditRepo;
    private final UserRepository userRepo;
    private final ProjectAndCustomerController projectHelper;
    private final FeatureMatchingService matchingService;
    private final NotificationService notificationService;
    private final SimpMessagingTemplate messagingTemplate;
    private final ObjectMapper objectMapper;

    public ConversationController(
            ConversationRepository convRepo, MessageRepository messageRepo,
            CustomerProjectRepository projectRepo, ProjectRequirementRepository reqRepo,
            FeatureMatchRepository matchRepo, RequirementSuggestionRepository sugRepo,
            RequirementAnalysisRepository analysisRepo, PricingCatalogRepository catalogRepo,
            PricingFeatureRepository featureRepo, AIClassificationFeedbackRepository aiFeedbackRepo,
            AuditLogRepository auditRepo, UserRepository userRepo,
            ProjectAndCustomerController projectHelper, FeatureMatchingService matchingService,
            NotificationService notificationService, SimpMessagingTemplate messagingTemplate,
            ObjectMapper objectMapper
    ) {
        this.convRepo = convRepo;
        this.messageRepo = messageRepo;
        this.projectRepo = projectRepo;
        this.reqRepo = reqRepo;
        this.matchRepo = matchRepo;
        this.sugRepo = sugRepo;
        this.analysisRepo = analysisRepo;
        this.catalogRepo = catalogRepo;
        this.featureRepo = featureRepo;
        this.aiFeedbackRepo = aiFeedbackRepo;
        this.auditRepo = auditRepo;
        this.userRepo = userRepo;
        this.projectHelper = projectHelper;
        this.matchingService = matchingService;
        this.notificationService = notificationService;
        this.messagingTemplate = messagingTemplate;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/conversations")
    public List<ConversationEntity> listMyConversations(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        if ("CUSTOMER".equals(principal.role())) {
            return convRepo.findByCustomerIdOrderByLastMessageAtDesc(principal.userId());
        }
        return convRepo.findByCompanyIdOrderByLastMessageAtDesc(principal.companyId());
    }

    @GetMapping("/conversations/{id}/room")
    public Map<String, Object> getConversationRoom(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) {
        ConversationEntity conv = authorizeParticipant(id, principal);
        List<MessageEntity> msgs = messageRepo.findByConversationIdOrderByCreatedAtAsc(id);
        CustomerProjectEntity project = projectRepo.findById(conv.getProjectId()).orElse(null);

        List<ProjectRequirementEntity> reqs = reqRepo.findByConversationId(id);
        List<Map<String, Object>> reqDtos = reqs.stream().map(r -> {
            FeatureMatchEntity m = matchRepo.findByRequirementId(r.getId()).orElse(null);
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("requirement", r);
            map.put("catalogMatch", m);
            return map;
        }).toList();

        RequirementAnalysisEntity analysis = analysisRepo.findByConversationId(id).orElse(null);
        List<RequirementSuggestionEntity> sugs = sugRepo.findByConversationId(id);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("conversation", conv);
        res.put("project", project);
        res.put("messages", msgs);
        res.put("requirements", reqDtos);
        res.put("suggestions", sugs);
        res.put("analysis", analysis);
        return res;
    }

    @PostMapping("/conversations/{id}/read")
    @Transactional
    public void markRead(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) {
        ConversationEntity conv = authorizeParticipant(id, principal);
        if ("CUSTOMER".equals(principal.role())) {
            conv.setUnreadByCustomer(0);
        } else {
            conv.setUnreadByCompany(0);
        }
        convRepo.save(conv);
    }

    @PostMapping("/conversations/{id}/messages")
    @Transactional
    public Map<String, Object> sendMessage(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        ConversationEntity conv = authorizeParticipant(id, principal);
        String content = String.valueOf(body.getOrDefault("content", "")).trim();
        boolean askAi = Boolean.parseBoolean(String.valueOf(body.getOrDefault("askAI", false)));

        if (content.isBlank() && !askAi) {
            throw new QuotationValidationException("Message content cannot be empty.");
        }

        boolean isCustomer = "CUSTOMER".equals(principal.role());
        Instant now = Instant.now();

        MessageEntity savedMsg = null;
        if (!content.isBlank()) {
            MessageEntity msg = new MessageEntity();
            msg.setId("msg_" + UUID.randomUUID().toString().substring(0, 8));
            msg.setConversationId(id);
            msg.setSenderId(principal.userId());
            msg.setSenderName(principal.name());
            msg.setSenderType(isCustomer ? "CUSTOMER" : "COMPANY");
            msg.setContent(content);
            msg.setSimulatedAi(false);
            msg.setCreatedAt(now);
            savedMsg = messageRepo.save(msg);

            conv.setLastMessageAt(now);
            if (isCustomer) {
                conv.setUnreadByCompany(conv.getUnreadByCompany() + 1);
            } else {
                conv.setUnreadByCustomer(conv.getUnreadByCustomer() + 1);
            }
            convRepo.save(conv);

            // Real-time WebSocket broadcast to authorized subscribers
            messagingTemplate.convertAndSend("/topic/conversations/" + id, savedMsg);

            if (isCustomer) {
                userRepo.findByCompanyId(conv.getCompanyId()).forEach(staff ->
                        notificationService.notifyUser(
                                staff.getId(), conv.getCompanyId(), "NEW_MESSAGE",
                                "New message from " + principal.name(), content,
                                "/company/conversations?id=" + id
                        )
                );
            } else {
                notificationService.notifyUser(
                        conv.getCustomerId(), null, "NEW_MESSAGE",
                        "New message from " + principal.name(), content,
                        "/customer/conversations?id=" + id
                );
            }
        }

        if (askAi || (isCustomer && content.length() > 25)) {
            CustomerProjectEntity proj = projectRepo.findById(conv.getProjectId()).orElseThrow();
            List<MessageEntity> allMsgs = messageRepo.findByConversationIdOrderByCreatedAtAsc(id);
            int beforeCount = allMsgs.size();
            projectHelper.runAndPersistAiAnalysis(conv, proj, allMsgs, content);
            List<MessageEntity> afterMsgs = messageRepo.findByConversationIdOrderByCreatedAtAsc(id);
            if (afterMsgs.size() > beforeCount) {
                MessageEntity aiMsg = afterMsgs.get(afterMsgs.size() - 1);
                messagingTemplate.convertAndSend("/topic/conversations/" + id, aiMsg);
            }
        }

        return getConversationRoom(id, principal);
    }

    @PostMapping("/conversations/{id}/confirm-scope")
    @Transactional
    public ConversationEntity confirmScope(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody(required = false) Map<String, Object> body
    ) throws Exception {
        ConversationEntity conv = authorizeParticipant(id, principal);
        conv.setScopeConfirmedByCustomer(true);
        if (body != null && body.containsKey("assumptions")) {
            conv.setDocumentedAssumptionsJson(objectMapper.writeValueAsString(body.get("assumptions")));
        }
        convRepo.save(conv);

        for (ProjectRequirementEntity r : reqRepo.findByConversationId(id)) {
            if ("REQUESTED".equals(r.getStatus())) {
                r.setStatus("CONFIRMED");
                r.setUpdatedAt(Instant.now());
                reqRepo.save(r);
            }
        }

        userRepo.findByCompanyId(conv.getCompanyId()).forEach(staff ->
                notificationService.notifyUser(
                        staff.getId(), conv.getCompanyId(), "REQUIREMENTS_CONFIRMED",
                        "Customer Confirmed Scope",
                        "Requirements confirmed for \"" + conv.getTitle() + "\". Ready to generate quotation.",
                        "/company/conversations?id=" + id
                )
        );
        return conv;
    }

    @PostMapping("/suggestions/{id}/respond")
    @Transactional
    public Map<String, Object> respondToSuggestion(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestParam boolean accept
    ) {
        RequirementSuggestionEntity sug = sugRepo.findById(id)
                .orElseThrow(() -> new QuotationValidationException("Suggestion not found."));
        ConversationEntity conv = authorizeParticipant(sug.getConversationId(), principal);
        sug.setStatus(accept ? "ACCEPTED" : "DECLINED");
        sugRepo.save(sug);

        if (accept) {
            ProjectRequirementEntity req = new ProjectRequirementEntity();
            req.setId("req_" + UUID.randomUUID().toString().substring(0, 8));
            req.setConversationId(conv.getId());
            req.setProjectId(conv.getProjectId());
            req.setCompanyId(conv.getCompanyId());
            req.setFeatureName(sug.getFeatureName());
            req.setDescription(sug.getRationale());
            req.setStatus("CONFIRMED");
            req.setComplexity(sug.getRecommendedComplexity());
            req.setRisk(sug.getRecommendedRisk());
            req.setDependenciesJson(sug.getDependenciesJson());
            req.setOptionalFeature(true);
            reqRepo.save(req);

            List<PricingFeatureEntity> catalogFeatures = catalogRepo.findByCompanyId(conv.getCompanyId())
                    .map(c -> c.getActiveVersionId() == null ? List.<PricingFeatureEntity>of() : featureRepo.findByVersionId(c.getActiveVersionId()))
                    .orElse(List.of());
            matchRepo.save(matchingService.match(req.getId(), req.getFeatureName(), req.getDescription(), catalogFeatures));
        }
        return Map.of("status", sug.getStatus());
    }

    @PutMapping("/requirements/{id}")
    @Transactional
    public ProjectRequirementEntity updateRequirement(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        ProjectRequirementEntity req = reqRepo.findById(id)
                .orElseThrow(() -> new QuotationValidationException("Requirement not found."));
        authorizeParticipant(req.getConversationId(), principal);

        String oldComp = req.getComplexity();
        String oldRisk = req.getRisk();

        if (body.containsKey("status")) req.setStatus(String.valueOf(body.get("status")));
        if (body.containsKey("complexity")) req.setComplexity(String.valueOf(body.get("complexity")));
        if (body.containsKey("risk")) req.setRisk(String.valueOf(body.get("risk")));

        String reason = String.valueOf(body.getOrDefault("correctionReason", "Updated in review"));
        if (!oldComp.equals(req.getComplexity()) || !oldRisk.equals(req.getRisk())) {
            req.setHumanCorrected(true);
            req.setHumanCorrectionNote(reason);

            AIClassificationFeedbackEntity fb = new AIClassificationFeedbackEntity();
            fb.setId("aif_" + UUID.randomUUID().toString().substring(0, 8));
            fb.setRequirementId(req.getId());
            fb.setCompanyId(req.getCompanyId());
            fb.setFeatureName(req.getFeatureName());
            fb.setFeatureDescription(req.getDescription());
            fb.setOriginalComplexity(oldComp);
            fb.setCorrectedComplexity(req.getComplexity());
            fb.setOriginalRisk(oldRisk);
            fb.setCorrectedRisk(req.getRisk());
            fb.setCorrectionReason(reason);
            fb.setCorrectedBy(principal.name());
            aiFeedbackRepo.save(fb);
        }

        if (body.containsKey("catalogFeatureId") || body.containsKey("manualHoursOverride")) {
            FeatureMatchEntity fm = matchRepo.findByRequirementId(id).orElseGet(() -> {
                FeatureMatchEntity n = new FeatureMatchEntity();
                n.setId("fm_" + UUID.randomUUID().toString().substring(0, 8));
                n.setRequirementId(id);
                return n;
            });
            String catFeatId = body.get("catalogFeatureId") == null ? "" : String.valueOf(body.get("catalogFeatureId"));
            if (!catFeatId.isBlank()) {
                PricingFeatureEntity pf = featureRepo.findById(catFeatId).orElseThrow();
                fm.setCatalogFeatureId(pf.getId());
                fm.setCatalogFeatureName(pf.getName());
                fm.setConfidence(new BigDecimal("1.00"));
                fm.setMatchMethod("MANUAL");
                fm.setNeedsAdminAttention(false);
            }
            if (body.get("manualHoursOverride") != null && !String.valueOf(body.get("manualHoursOverride")).isBlank()) {
                fm.setManualHoursOverride(new BigDecimal(String.valueOf(body.get("manualHoursOverride"))));
                fm.setNeedsAdminAttention(false);
            }
            req.setStatus("CONFIRMED");
            matchRepo.save(fm);
        }

        req.setUpdatedAt(Instant.now());
        return reqRepo.save(req);
    }

    @PostMapping("/conversations/{id}/requirements")
    @Transactional
    public ProjectRequirementEntity addManualRequirement(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        ConversationEntity conv = authorizeParticipant(id, principal);
        ProjectRequirementEntity req = new ProjectRequirementEntity();
        req.setId("req_" + UUID.randomUUID().toString().substring(0, 8));
        req.setConversationId(id);
        req.setProjectId(conv.getProjectId());
        req.setCompanyId(conv.getCompanyId());
        req.setFeatureName(String.valueOf(body.get("featureName")).trim());
        req.setDescription(String.valueOf(body.getOrDefault("description", req.getFeatureName())));
        req.setComplexity(String.valueOf(body.getOrDefault("complexity", "MEDIUM")));
        req.setRisk(String.valueOf(body.getOrDefault("risk", "LOW")));
        req.setOptionalFeature(Boolean.parseBoolean(String.valueOf(body.getOrDefault("optionalFeature", false))));

        List<PricingFeatureEntity> catalogFeatures = catalogRepo.findByCompanyId(conv.getCompanyId())
                .map(c -> c.getActiveVersionId() == null ? List.<PricingFeatureEntity>of() : featureRepo.findByVersionId(c.getActiveVersionId()))
                .orElse(List.of());
        FeatureMatchEntity fm = matchingService.match(req.getId(), req.getFeatureName(), req.getDescription(), catalogFeatures);
        req.setStatus(fm.isNeedsAdminAttention() ? "NEEDS_CLARIFICATION" : "CONFIRMED");
        reqRepo.save(req);
        matchRepo.save(fm);
        return req;
    }

    private ConversationEntity authorizeParticipant(String conversationId, QuoteWisePrincipal principal) {
        ConversationEntity conv = convRepo.findById(conversationId)
                .orElseThrow(() -> new QuotationValidationException("Conversation not found."));
        boolean ok = principal.userId().equals(conv.getCustomerId())
                || (principal.companyId() != null && principal.companyId().equals(conv.getCompanyId()));
        if (!ok) {
            throw new TenantAccessDeniedException("Unauthorized access to this conversation.");
        }
        return conv;
    }
}
