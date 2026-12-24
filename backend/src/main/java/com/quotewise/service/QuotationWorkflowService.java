package com.quotewise.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.entity.*;
import com.quotewise.estimation.QuotationCalculationEngine;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.security.TenantAccessGuard;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
public class QuotationWorkflowService {

    private static final Map<String, Set<String>> VALID_TRANSITIONS = Map.ofEntries(
            Map.entry("DRAFT", Set.of("PENDING_REVIEW", "APPROVED", "REJECTED_BY_COMPANY", "SUPERSEDED")),
            Map.entry("PENDING_REVIEW", Set.of("APPROVED", "REJECTED_BY_COMPANY", "DRAFT")),
            Map.entry("APPROVED", Set.of("SENT_TO_CUSTOMER", "DRAFT", "SUPERSEDED")),
            Map.entry("REJECTED_BY_COMPANY", Set.of("DRAFT")),
            Map.entry("SENT_TO_CUSTOMER", Set.of("UNDER_NEGOTIATION", "REVISION_REQUESTED", "ACCEPTED_BY_CUSTOMER", "REJECTED_BY_CUSTOMER", "EXPIRED", "SUPERSEDED")),
            Map.entry("UNDER_NEGOTIATION", Set.of("REVISION_REQUESTED", "SUPERSEDED", "ACCEPTED_BY_CUSTOMER", "REJECTED_BY_CUSTOMER")),
            Map.entry("REVISION_REQUESTED", Set.of("DRAFT", "PENDING_REVIEW", "SUPERSEDED")),
            Map.entry("REJECTED_BY_CUSTOMER", Set.of("REVISION_REQUESTED"))
    );

    private final QuotationRepository quotRepo;
    private final QuotationVersionRepository versionRepo;
    private final QuotationItemRepository itemRepo;
    private final QuotationApprovalRepository approvalRepo;
    private final PricingRuleRepository ruleRepo;
    private final PricingRuleSnapshotRepository snapRepo;
    private final PricingCatalogRepository catalogRepo;
    private final PricingFeatureRepository featureRepo;
    private final ConversationRepository convRepo;
    private final CustomerProjectRepository projectRepo;
    private final CompanyInquiryRepository inquiryRepo;
    private final ProjectRequirementRepository reqRepo;
    private final FeatureMatchRepository matchRepo;
    private final DealRepository dealRepo;
    private final NegotiationRepository negRepo;
    private final AuditLogRepository auditRepo;
    private final UserRepository userRepo;
    private final QuotationCalculationEngine engine;
    private final NotificationService notificationService;
    private final TenantAccessGuard guard;
    private final ObjectMapper objectMapper;

    public QuotationWorkflowService(
            QuotationRepository quotRepo, QuotationVersionRepository versionRepo,
            QuotationItemRepository itemRepo, QuotationApprovalRepository approvalRepo,
            PricingRuleRepository ruleRepo, PricingRuleSnapshotRepository snapRepo,
            PricingCatalogRepository catalogRepo, PricingFeatureRepository featureRepo,
            ConversationRepository convRepo, CustomerProjectRepository projectRepo,
            CompanyInquiryRepository inquiryRepo, ProjectRequirementRepository reqRepo,
            FeatureMatchRepository matchRepo, DealRepository dealRepo,
            NegotiationRepository negRepo, AuditLogRepository auditRepo,
            UserRepository userRepo, QuotationCalculationEngine engine,
            NotificationService notificationService, TenantAccessGuard guard,
            ObjectMapper objectMapper
    ) {
        this.quotRepo = quotRepo;
        this.versionRepo = versionRepo;
        this.itemRepo = itemRepo;
        this.approvalRepo = approvalRepo;
        this.ruleRepo = ruleRepo;
        this.snapRepo = snapRepo;
        this.catalogRepo = catalogRepo;
        this.featureRepo = featureRepo;
        this.convRepo = convRepo;
        this.projectRepo = projectRepo;
        this.inquiryRepo = inquiryRepo;
        this.reqRepo = reqRepo;
        this.matchRepo = matchRepo;
        this.dealRepo = dealRepo;
        this.negRepo = negRepo;
        this.auditRepo = auditRepo;
        this.userRepo = userRepo;
        this.engine = engine;
        this.notificationService = notificationService;
        this.guard = guard;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public Map<String, Object> generateDraftQuotation(String conversationId, QuoteWisePrincipal principal) throws Exception {
        ConversationEntity conv = convRepo.findById(conversationId)
                .orElseThrow(() -> new QuotationValidationException("Conversation not found."));
        guard.assertCompanyTenantAccess(principal.companyId(), conv.getCompanyId());

        CustomerProjectEntity project = projectRepo.findById(conv.getProjectId())
                .orElseThrow(() -> new QuotationValidationException("Project not found."));
        PricingRuleEntity rule = ruleRepo.findByCompanyId(conv.getCompanyId())
                .orElseThrow(() -> new QuotationValidationException("Pricing rules not configured."));

        PricingRuleSnapshotEntity snap = snapshotFromRule(rule);
        snapRepo.save(snap);

        List<PricingFeatureEntity> activeCatalog = catalogRepo.findByCompanyId(conv.getCompanyId())
                .map(c -> c.getActiveVersionId() == null ? List.<PricingFeatureEntity>of() : featureRepo.findByVersionId(c.getActiveVersionId()))
                .orElse(List.of());
        Map<String, PricingFeatureEntity> featById = new HashMap<>();
        activeCatalog.forEach(f -> featById.put(f.getId(), f));

        List<ProjectRequirementEntity> eligibleReqs = reqRepo.findByConversationId(conversationId).stream()
                .filter(r -> List.of("CONFIRMED", "REQUESTED", "NEEDS_CLARIFICATION").contains(r.getStatus()))
                .toList();

        if (eligibleReqs.isEmpty()) {
            throw new QuotationValidationException("Confirm at least one requirement before generating a quotation.");
        }

        String quotId = "quot_" + UUID.randomUUID().toString().substring(0, 8);
        String verId = "qv_" + UUID.randomUUID().toString().substring(0, 8);
        String qNum = "QW-2026-" + (1000 + new Random().nextInt(8999));

        QuotationEntity quot = new QuotationEntity();
        quot.setId(quotId);
        quot.setQuotationNumber(qNum);
        quot.setInquiryId(conv.getInquiryId());
        quot.setProjectId(project.getId());
        quot.setCustomerId(conv.getCustomerId());
        quot.setCompanyId(conv.getCompanyId());
        quot.setConversationId(conversationId);
        quot.setProjectTitle(project.getTitle());
        quot.setProjectScope(project.getDescription());
        quot.setCurrentVersionId(verId);
        quot.setStatus("PENDING_REVIEW");
        quot.setDemo(false);
        quotRepo.save(quot);

        QuotationVersionEntity ver = new QuotationVersionEntity();
        ver.setId(verId);
        ver.setQuotationId(quotId);
        ver.setVersionNumber(1);
        ver.setStatus("PENDING_REVIEW");
        ver.setSnapshotId(snap.getId());
        ver.setAssumptionsJson(conv.getDocumentedAssumptionsJson() != null
                ? conv.getDocumentedAssumptionsJson()
                : objectMapper.writeValueAsString(List.of("Client provides brand assets & Razorpay/payment KYC before Sprint 2")));
        ver.setExclusionsJson(objectMapper.writeValueAsString(List.of("Third-party cloud hosting & SMS gateway fees")));
        ver.setEstimatedDeliveryTimeline(project.getExpectedTimeline() != null ? project.getExpectedTimeline() : "8 weeks");
        ver.setPaymentTerms("30% advance, 40% UAT milestone, 30% production go-live");
        ver.setValidityDate("2027-02-28");
        ver.setMaintenanceTerms("30 days post-launch defect warranty");
        ver.setSupportTerms("IST business-hours email & chat support");
        ver.setChangeSummary("Generated from active pricing catalog");
        ver.setCreatedBy(principal.name());

        List<QuotationItemEntity> items = new ArrayList<>();
        for (ProjectRequirementEntity req : eligibleReqs) {
            FeatureMatchEntity match = matchRepo.findByRequirementId(req.getId()).orElse(null);
            PricingFeatureEntity pf = (match != null && match.getCatalogFeatureId() != null)
                    ? featById.get(match.getCatalogFeatureId()) : null;
            items.add(engine.calculateItem(verId, req, pf, match, snap));
        }
        engine.recalculateVersionTotals(ver, items, snap, BigDecimal.ZERO);
        qVerSave(ver, items);

        inquiryRepo.findById(conv.getInquiryId()).ifPresent(inq -> {
            inq.setStatus("QUOTATION_DRAFT");
            inq.setUpdatedAt(Instant.now());
            inquiryRepo.save(inq);
        });

        userRepo.findByCompanyId(conv.getCompanyId()).stream()
                .filter(u -> "COMPANY_ADMIN".equals(u.getRole()))
                .forEach(admin -> notificationService.notifyUser(
                        admin.getId(), conv.getCompanyId(), "QUOTATION_SUBMITTED",
                        "Quotation " + qNum + " Pending Approval",
                        "Review and approve quotation for \"" + project.getTitle() + "\".",
                        "/company/approvals"
                ));

        return buildQuotationDto(quot);
    }

    @Transactional
    public Map<String, Object> editDraftQuotation(String quotationId, QuoteWisePrincipal principal, Map<String, Object> body) throws Exception {
        QuotationEntity quot = quotRepo.findById(quotationId)
                .orElseThrow(() -> new QuotationValidationException("Quotation not found."));
        guard.assertCompanyTenantAccess(principal.companyId(), quot.getCompanyId());

        QuotationVersionEntity ver = versionRepo.findById(quot.getCurrentVersionId()).orElseThrow();
        PricingRuleSnapshotEntity snap = snapRepo.findById(ver.getSnapshotId()).orElseThrow();
        List<QuotationItemEntity> items = itemRepo.findByVersionId(ver.getId());

        BigDecimal oldTotal = ver.getFinalAmount();

        if (body.containsKey("items")) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemEdits = (List<Map<String, Object>>) body.get("items");
            Map<String, Map<String, Object>> editMap = new HashMap<>();
            itemEdits.forEach(m -> editMap.put(String.valueOf(m.get("id")), m));
            for (QuotationItemEntity item : items) {
                Map<String, Object> ed = editMap.get(item.getId());
                if (ed == null) continue;
                if (ed.containsKey("included")) item.setIncluded(Boolean.parseBoolean(String.valueOf(ed.get("included"))));
                if (ed.containsKey("complexity")) item.setComplexity(String.valueOf(ed.get("complexity")));
                if (ed.containsKey("risk")) item.setRisk(String.valueOf(ed.get("risk")));
                if (ed.containsKey("baseHours")) item.setBaseHours(new BigDecimal(String.valueOf(ed.get("baseHours"))));
                if (ed.containsKey("unitPrice")) item.setUnitPrice(new BigDecimal(String.valueOf(ed.get("unitPrice"))));
            }
        }

        BigDecimal disc = body.containsKey("discountPercent")
                ? new BigDecimal(String.valueOf(body.get("discountPercent")))
                : ver.getDiscountPercent();

        if (body.containsKey("estimatedDeliveryTimeline")) ver.setEstimatedDeliveryTimeline(String.valueOf(body.get("estimatedDeliveryTimeline")));
        if (body.containsKey("paymentTerms")) ver.setPaymentTerms(String.valueOf(body.get("paymentTerms")));
        if (body.containsKey("validityDate")) ver.setValidityDate(String.valueOf(body.get("validityDate")));
        if (body.containsKey("assumptions")) ver.setAssumptionsJson(objectMapper.writeValueAsString(body.get("assumptions")));
        if (body.containsKey("exclusions")) ver.setExclusionsJson(objectMapper.writeValueAsString(body.get("exclusions")));

        engine.recalculateVersionTotals(ver, items, snap, disc);
        qVerSave(ver, items);

        quot.setUpdatedAt(Instant.now());
        quotRepo.save(quot);

        if (oldTotal.compareTo(ver.getFinalAmount()) != 0) {
            AuditLogEntity log = new AuditLogEntity();
            log.setId("aud_" + UUID.randomUUID().toString().substring(0, 8));
            log.setEntityType("QUOTATION");
            log.setEntityId(quot.getId());
            log.setCompanyId(quot.getCompanyId());
            log.setFieldName("finalAmount");
            log.setPreviousValue(oldTotal.toPlainString());
            log.setNewValue(ver.getFinalAmount().toPlainString());
            log.setModifiedBy(principal.name());
            log.setReason(String.valueOf(body.getOrDefault("reason", "Administrator updated quotation pricing")));
            auditRepo.save(log);
        }

        return buildQuotationDto(quot);
    }

    @Transactional
    public Map<String, Object> reviewApproval(
            String quotationId, QuoteWisePrincipal principal, String decision, String reason, boolean sendImmediately
    ) {
        guard.assertAdminRole(principal);
        QuotationEntity quot = quotRepo.findById(quotationId)
                .orElseThrow(() -> new QuotationValidationException("Quotation not found."));
        guard.assertCompanyTenantAccess(principal.companyId(), quot.getCompanyId());

        QuotationVersionEntity ver = versionRepo.findById(quot.getCurrentVersionId()).orElseThrow();
        List<QuotationItemEntity> items = itemRepo.findByVersionId(ver.getId());

        if ("APPROVED".equalsIgnoreCase(decision)) {
            List<QuotationItemEntity> unpricedUnknown = items.stream()
                    .filter(i -> i.isIncluded() && i.isUnknownFeature() && i.getLineTotal().compareTo(BigDecimal.ZERO) == 0)
                    .toList();
            if (!unpricedUnknown.isEmpty() && (ver.getAssumptionsJson() == null || ver.getAssumptionsJson().length() <= 4)) {
                throw new QuotationValidationException("Cannot approve quotation with unpriced unknown feature(s). Estimate manually or document assumptions.");
            }
            assertTransition(quot.getStatus(), "APPROVED");
            String nextStatus = sendImmediately ? "SENT_TO_CUSTOMER" : "APPROVED";
            quot.setStatus(nextStatus);
            ver.setStatus(nextStatus);
        } else if ("REJECTED".equalsIgnoreCase(decision)) {
            assertTransition(quot.getStatus(), "REJECTED_BY_COMPANY");
            quot.setStatus("REJECTED_BY_COMPANY");
            ver.setStatus("REJECTED_BY_COMPANY");
        } else {
            quot.setStatus("DRAFT");
            ver.setStatus("DRAFT");
        }

        quot.setUpdatedAt(Instant.now());
        versionRepo.save(ver);
        quotRepo.save(quot);

        QuotationApprovalEntity app = new QuotationApprovalEntity();
        app.setId("app_" + UUID.randomUUID().toString().substring(0, 8));
        app.setQuotationId(quot.getId());
        app.setVersionId(ver.getId());
        app.setCompanyId(quot.getCompanyId());
        app.setReviewerId(principal.userId());
        app.setReviewerName(principal.name());
        app.setDecision(decision);
        app.setReason(reason);
        approvalRepo.save(app);

        AuditLogEntity log = new AuditLogEntity();
        log.setId("aud_" + UUID.randomUUID().toString().substring(0, 8));
        log.setEntityType("QUOTATION");
        log.setEntityId(quot.getId());
        log.setCompanyId(quot.getCompanyId());
        log.setFieldName("status");
        log.setPreviousValue("PENDING_REVIEW");
        log.setNewValue(quot.getStatus());
        log.setModifiedBy(principal.name());
        log.setReason(reason);
        auditRepo.save(log);

        if ("SENT_TO_CUSTOMER".equals(quot.getStatus())) {
            inquiryRepo.findById(quot.getInquiryId()).ifPresent(inq -> {
                inq.setStatus("QUOTATION_SENT");
                inq.setUpdatedAt(Instant.now());
                inquiryRepo.save(inq);
            });
            notificationService.notifyUser(
                    quot.getCustomerId(), null, "QUOTATION_APPROVED",
                    "Approved Quotation Received: " + quot.getQuotationNumber(),
                    "You received an approved quotation for \"" + quot.getProjectTitle() + "\".",
                    "/customer/quotations/" + quot.getId()
            );
        }
        return buildQuotationDto(quot);
    }

    @Transactional
    public Map<String, Object> customerRespond(
            String quotationId, QuoteWisePrincipal principal, String decision, String note
    ) throws Exception {
        QuotationEntity quot = quotRepo.findById(quotationId)
                .orElseThrow(() -> new QuotationValidationException("Quotation not found."));
        guard.assertCustomerAccess(principal.userId(), quot.getCustomerId());

        if (!List.of("SENT_TO_CUSTOMER", "UNDER_NEGOTIATION").contains(quot.getStatus())) {
            throw new QuotationValidationException("Only active approved quotations sent to the customer can be accepted or declined.");
        }

        QuotationVersionEntity ver = versionRepo.findById(quot.getCurrentVersionId()).orElseThrow();
        if ("SUPERSEDED".equals(ver.getStatus()) || "EXPIRED".equals(ver.getStatus())) {
            throw new QuotationValidationException("Superseded or expired quotation versions cannot be accepted.");
        }

        if ("ACCEPT".equalsIgnoreCase(decision)) {
            if (dealRepo.findByQuotationId(quot.getId()).isPresent()) {
                throw new QuotationValidationException("A deal has already been confirmed for this quotation.");
            }
            quot.setStatus("ACCEPTED_BY_CUSTOMER");
            ver.setStatus("ACCEPTED_BY_CUSTOMER");
            quot.setCustomerDecisionNote(note);
            quot.setUpdatedAt(Instant.now());
            versionRepo.save(ver);
            quotRepo.save(quot);

            PricingRuleSnapshotEntity snap = snapRepo.findById(ver.getSnapshotId()).orElseThrow();
            List<String> scopeItems = itemRepo.findByVersionId(ver.getId()).stream()
                    .filter(QuotationItemEntity::isIncluded)
                    .map(QuotationItemEntity::getFeatureName)
                    .toList();

            DealEntity deal = new DealEntity();
            deal.setId("deal_" + UUID.randomUUID().toString().substring(0, 8));
            deal.setQuotationId(quot.getId());
            deal.setAcceptedVersionId(ver.getId());
            deal.setAcceptedVersionNumber(ver.getVersionNumber());
            deal.setInquiryId(quot.getInquiryId());
            deal.setProjectId(quot.getProjectId());
            deal.setCustomerId(quot.getCustomerId());
            deal.setCompanyId(quot.getCompanyId());
            deal.setProjectTitle(quot.getProjectTitle());
            deal.setAgreedAmount(ver.getFinalAmount());
            deal.setCurrency(snap.getCurrency());
            deal.setAgreedTimeline(ver.getEstimatedDeliveryTimeline());
            deal.setConfirmedScopeJson(objectMapper.writeValueAsString(scopeItems));
            deal.setLifecycleStatus("DEAL_CONFIRMED");
            deal.setDemo(false);
            dealRepo.save(deal);

            inquiryRepo.findById(quot.getInquiryId()).ifPresent(inq -> {
                inq.setStatus("ACCEPTED");
                inq.setUpdatedAt(Instant.now());
                inquiryRepo.save(inq);
            });
            projectRepo.findById(quot.getProjectId()).ifPresent(p -> {
                p.setStatus("AWARDED");
                p.setUpdatedAt(Instant.now());
                projectRepo.save(p);
            });
            negRepo.findByQuotationId(quot.getId()).ifPresent(n -> {
                n.setStatus("RESOLVED");
                n.setUpdatedAt(Instant.now());
                negRepo.save(n);
            });

            userRepo.findByCompanyId(quot.getCompanyId()).forEach(staff ->
                    notificationService.notifyUser(
                            staff.getId(), quot.getCompanyId(), "QUOTATION_ACCEPTED",
                            "Deal Confirmed: " + quot.getQuotationNumber(),
                            principal.name() + " accepted quotation for \"" + quot.getProjectTitle() + "\".",
                            "/company/deals"
                    )
            );
            return Map.of("quotation", buildQuotationDto(quot), "deal", deal);
        }

        String next = "REJECT".equalsIgnoreCase(decision) ? "REJECTED_BY_CUSTOMER" : "REVISION_REQUESTED";
        quot.setStatus(next);
        ver.setStatus(next);
        quot.setCustomerDecisionNote(note);
        quot.setUpdatedAt(Instant.now());
        versionRepo.save(ver);
        quotRepo.save(quot);

        userRepo.findByCompanyId(quot.getCompanyId()).forEach(staff ->
                notificationService.notifyUser(
                        staff.getId(), quot.getCompanyId(), "QUOTATION_REJECTED_BY_CUSTOMER",
                        "REJECT".equalsIgnoreCase(decision) ? "Quotation Declined: " + quot.getQuotationNumber() : "Revision Requested",
                        note == null || note.isBlank() ? "Customer responded on quotation." : note,
                        "/company/negotiations"
                )
        );
        return Map.of("quotation", buildQuotationDto(quot));
    }

    public List<Map<String, Object>> listForActor(QuoteWisePrincipal principal) {
        List<QuotationEntity> raw;
        if ("CUSTOMER".equals(principal.role())) {
            raw = quotRepo.findByCustomerIdOrderByUpdatedAtDesc(principal.userId()).stream()
                    .filter(q -> !List.of("DRAFT", "PENDING_REVIEW", "REJECTED_BY_COMPANY").contains(q.getStatus()))
                    .toList();
        } else {
            raw = quotRepo.findByCompanyIdOrderByUpdatedAtDesc(principal.companyId());
        }
        return raw.stream().map(this::buildQuotationDto).toList();
    }

    public Map<String, Object> getForActor(String quotationId, QuoteWisePrincipal principal) {
        QuotationEntity q = quotRepo.findById(quotationId)
                .orElseThrow(() -> new QuotationValidationException("Quotation not found."));
        if ("CUSTOMER".equals(principal.role())) {
            guard.assertCustomerAccess(principal.userId(), q.getCustomerId());
            if (List.of("DRAFT", "PENDING_REVIEW", "REJECTED_BY_COMPANY").contains(q.getStatus())) {
                throw new QuotationValidationException("Unapproved quotations cannot be viewed by customers.");
            }
        } else {
            guard.assertCompanyTenantAccess(principal.companyId(), q.getCompanyId());
        }
        return buildQuotationDto(q);
    }

    public Map<String, Object> buildQuotationDto(QuotationEntity q) {
        List<QuotationVersionEntity> vers = versionRepo.findByQuotationIdOrderByVersionNumberAsc(q.getId());
        List<Map<String, Object>> verDtos = vers.stream().map(v -> {
            Map<String, Object> vm = new LinkedHashMap<>();
            vm.put("version", v);
            vm.put("snapshot", snapRepo.findById(v.getSnapshotId()).orElse(null));
            vm.put("items", itemRepo.findByVersionId(v.getId()));
            return vm;
        }).toList();

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("quotation", q);
        m.put("customerName", userRepo.findById(q.getCustomerId()).map(UserEntity::getName).orElse("Customer"));
        m.put("versions", verDtos);
        m.put("approvals", approvalRepo.findByQuotationIdOrderByCreatedAtDesc(q.getId()));
        m.put("auditLogs", auditRepo.findByEntityIdOrderByCreatedAtDesc(q.getId()));
        return m;
    }

    public PricingRuleSnapshotEntity snapshotFromRule(PricingRuleEntity rule) {
        PricingRuleSnapshotEntity snap = new PricingRuleSnapshotEntity();
        snap.setId("snap_" + UUID.randomUUID().toString().substring(0, 8));
        snap.setCompanyId(rule.getCompanyId());
        snap.setCurrency(rule.getCurrency());
        snap.setDefaultHourlyRate(rule.getDefaultHourlyRate());
        snap.setSmallMultiplier(rule.getSmallMultiplier());
        snap.setMediumMultiplier(rule.getMediumMultiplier());
        snap.setLargeMultiplier(rule.getLargeMultiplier());
        snap.setLowRiskMultiplier(rule.getLowRiskMultiplier());
        snap.setMediumRiskMultiplier(rule.getMediumRiskMultiplier());
        snap.setHighRiskMultiplier(rule.getHighRiskMultiplier());
        snap.setMaxDiscountPercent(rule.getMaxDiscountPercent());
        snap.setTaxPercent(rule.getTaxPercent());
        snap.setTaxInclusive(rule.isTaxInclusive());
        snap.setGstRegistrationInfo(rule.getGstRegistrationInfo());
        return snap;
    }

    private void qVerSave(QuotationVersionEntity ver, List<QuotationItemEntity> items) {
        versionRepo.save(ver);
        itemRepo.saveAll(items);
    }

    private void assertTransition(String current, String next) {
        if (current.equals(next)) return;
        if (!VALID_TRANSITIONS.getOrDefault(current, Set.of()).contains(next)) {
            throw new QuotationValidationException("Invalid quotation transition from " + current + " to " + next);
        }
    }
}
