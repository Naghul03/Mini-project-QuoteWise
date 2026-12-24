package com.quotewise.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.ai.AIProvider;
import com.quotewise.entity.*;
import com.quotewise.estimation.QuotationCalculationEngine;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.security.TenantAccessGuard;
import com.quotewise.service.NotificationService;
import com.quotewise.service.QuotationWorkflowService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/negotiations")
public class NegotiationController {

    private final NegotiationRepository negRepo;
    private final CounterOfferRepository offerRepo;
    private final NegotiationEventRepository eventRepo;
    private final QuotationRepository quotRepo;
    private final QuotationVersionRepository versionRepo;
    private final QuotationItemRepository itemRepo;
    private final PricingRuleSnapshotRepository snapRepo;
    private final QuotationApprovalRepository approvalRepo;
    private final UserRepository userRepo;
    private final QuotationCalculationEngine engine;
    private final QuotationWorkflowService workflowService;
    private final AIProvider aiProvider;
    private final NotificationService notificationService;
    private final TenantAccessGuard guard;
    private final ObjectMapper objectMapper;

    public NegotiationController(
            NegotiationRepository negRepo, CounterOfferRepository offerRepo,
            NegotiationEventRepository eventRepo, QuotationRepository quotRepo,
            QuotationVersionRepository versionRepo, QuotationItemRepository itemRepo,
            PricingRuleSnapshotRepository snapRepo, QuotationApprovalRepository approvalRepo,
            UserRepository userRepo, QuotationCalculationEngine engine,
            QuotationWorkflowService workflowService, AIProvider aiProvider,
            NotificationService notificationService, TenantAccessGuard guard,
            ObjectMapper objectMapper
    ) {
        this.negRepo = negRepo;
        this.offerRepo = offerRepo;
        this.eventRepo = eventRepo;
        this.quotRepo = quotRepo;
        this.versionRepo = versionRepo;
        this.itemRepo = itemRepo;
        this.snapRepo = snapRepo;
        this.approvalRepo = approvalRepo;
        this.userRepo = userRepo;
        this.engine = engine;
        this.workflowService = workflowService;
        this.aiProvider = aiProvider;
        this.notificationService = notificationService;
        this.guard = guard;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    public List<Map<String, Object>> listMine(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        List<NegotiationEntity> negs = "CUSTOMER".equals(principal.role())
                ? negRepo.findByCustomerIdOrderByUpdatedAtDesc(principal.userId())
                : negRepo.findByCompanyIdOrderByUpdatedAtDesc(principal.companyId());

        return negs.stream().map(n -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("negotiation", n);
            m.put("offers", offerRepo.findByNegotiationIdOrderByCreatedAtAsc(n.getId()));
            quotRepo.findById(n.getQuotationId()).ifPresent(q -> m.put("quotation", workflowService.buildQuotationDto(q)));
            return m;
        }).toList();
    }

    @PostMapping("/{quotationId}/counteroffer")
    @Transactional
    public Map<String, Object> submitCounterOffer(
            @PathVariable String quotationId,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        QuotationEntity quot = quotRepo.findById(quotationId)
                .orElseThrow(() -> new QuotationValidationException("Quotation not found."));
        guard.assertCustomerAccess(principal.userId(), quot.getCustomerId());

        QuotationVersionEntity curVer = versionRepo.findById(quot.getCurrentVersionId()).orElseThrow();
        List<String> optionalNames = itemRepo.findByVersionId(curVer.getId()).stream()
                .filter(i -> i.isOptionalItem() && i.isIncluded())
                .map(QuotationItemEntity::getFeatureName).toList();

        Double targetBudget = body.get("proposedBudget") != null && !String.valueOf(body.get("proposedBudget")).isBlank()
                ? Double.valueOf(String.valueOf(body.get("proposedBudget"))) : null;

        List<String> aiTips = aiProvider.assistNegotiation(
                quot.getQuotationNumber(), curVer.getFinalAmount().doubleValue(), targetBudget, optionalNames
        );

        NegotiationEntity neg = negRepo.findByQuotationId(quotationId).orElseGet(() -> {
            NegotiationEntity n = new NegotiationEntity();
            n.setId("neg_" + UUID.randomUUID().toString().substring(0, 8));
            n.setQuotationId(quotationId);
            n.setInquiryId(quot.getInquiryId());
            n.setCustomerId(quot.getCustomerId());
            n.setCompanyId(quot.getCompanyId());
            n.setStatus("OPEN");
            return negRepo.save(n);
        });

        CounterOfferEntity offer = new CounterOfferEntity();
        offer.setId("co_" + UUID.randomUUID().toString().substring(0, 8));
        offer.setNegotiationId(neg.getId());
        offer.setQuotationId(quotationId);
        offer.setVersionId(curVer.getId());
        offer.setSenderRole("CUSTOMER");
        offer.setSenderId(principal.userId());
        offer.setSenderName(principal.name());
        if (targetBudget != null) offer.setProposedBudget(BigDecimal.valueOf(targetBudget));
        if (body.get("requestedDiscountPercent") != null && !String.valueOf(body.get("requestedDiscountPercent")).isBlank()) {
            offer.setRequestedDiscountPercent(new BigDecimal(String.valueOf(body.get("requestedDiscountPercent"))));
        }
        if (body.get("requestedTimeline") != null) offer.setRequestedTimeline(String.valueOf(body.get("requestedTimeline")));
        offer.setMessage(String.valueOf(body.get("message")));
        offer.setAiSuggestionsJson(objectMapper.writeValueAsString(aiTips));
        offer.setStatus("PENDING");
        offerRepo.save(offer);

        quot.setStatus("UNDER_NEGOTIATION");
        curVer.setStatus("UNDER_NEGOTIATION");
        quot.setUpdatedAt(Instant.now());
        versionRepo.save(curVer);
        quotRepo.save(quot);

        NegotiationEventEntity ev = new NegotiationEventEntity();
        ev.setId("nev_" + UUID.randomUUID().toString().substring(0, 8));
        ev.setNegotiationId(neg.getId());
        ev.setEventType("CUSTOMER_COUNTEROFFER");
        ev.setActorId(principal.userId());
        ev.setDetails(offer.getMessage());
        eventRepo.save(ev);

        userRepo.findByCompanyId(quot.getCompanyId()).forEach(staff ->
                notificationService.notifyUser(
                        staff.getId(), quot.getCompanyId(), "COUNTEROFFER_RECEIVED",
                        "Counteroffer on " + quot.getQuotationNumber(), offer.getMessage(),
                        "/company/negotiations"
                )
        );

        return Map.of("negotiation", neg, "offer", offer);
    }

    @PostMapping("/{quotationId}/respond")
    @Transactional
    public Map<String, Object> companyRespond(
            @PathVariable String quotationId,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        guard.assertAdminRole(principal);
        QuotationEntity quot = quotRepo.findById(quotationId)
                .orElseThrow(() -> new QuotationValidationException("Quotation not found."));
        guard.assertCompanyTenantAccess(principal.companyId(), quot.getCompanyId());

        String offerId = String.valueOf(body.get("offerId"));
        String action = String.valueOf(body.getOrDefault("action", "REVISE"));
        String message = String.valueOf(body.getOrDefault("message", "Revised quotation issued."));

        NegotiationEntity neg = negRepo.findByQuotationId(quotationId).orElseThrow();
        CounterOfferEntity customerOffer = offerRepo.findById(offerId).orElseThrow();
        QuotationVersionEntity curVer = versionRepo.findById(quot.getCurrentVersionId()).orElseThrow();

        if ("REJECT".equalsIgnoreCase(action)) {
            customerOffer.setStatus("REJECTED");
            offerRepo.save(customerOffer);
            quot.setStatus("SENT_TO_CUSTOMER");
            curVer.setStatus("SENT_TO_CUSTOMER");
            versionRepo.save(curVer);
            quotRepo.save(quot);
            return Map.of("status", "REJECTED");
        }

        // ACCEPT or REVISE -> create immutable new QuotationVersion
        PricingRuleSnapshotEntity snap = snapRepo.findById(curVer.getSnapshotId()).orElseThrow();
        List<QuotationItemEntity> oldItems = itemRepo.findByVersionId(curVer.getId());

        @SuppressWarnings("unchecked")
        List<String> excludedIds = body.get("excludedItemIds") instanceof List<?> l
                ? l.stream().map(String::valueOf).toList() : List.of();

        int nextVerNum = versionRepo.findByQuotationIdOrderByVersionNumberAsc(quotationId).size() + 1;
        String newVerId = "qv_" + UUID.randomUUID().toString().substring(0, 8);

        QuotationVersionEntity newVer = new QuotationVersionEntity();
        newVer.setId(newVerId);
        newVer.setQuotationId(quotationId);
        newVer.setVersionNumber(nextVerNum);
        newVer.setStatus("SENT_TO_CUSTOMER");
        newVer.setSnapshotId(snap.getId());
        newVer.setAssumptionsJson(curVer.getAssumptionsJson());
        newVer.setExclusionsJson(curVer.getExclusionsJson());
        newVer.setEstimatedDeliveryTimeline(String.valueOf(body.getOrDefault("revisedTimeline", curVer.getEstimatedDeliveryTimeline())));
        newVer.setPaymentTerms(curVer.getPaymentTerms());
        newVer.setValidityDate(curVer.getValidityDate());
        newVer.setMaintenanceTerms(curVer.getMaintenanceTerms());
        newVer.setSupportTerms(curVer.getSupportTerms());
        newVer.setChangeSummary(message);
        newVer.setCreatedBy(principal.name());

        List<QuotationItemEntity> newItems = new ArrayList<>();
        for (QuotationItemEntity oi : oldItems) {
            QuotationItemEntity ni = new QuotationItemEntity();
            ni.setId("qi_" + UUID.randomUUID().toString().substring(0, 8));
            ni.setVersionId(newVerId);
            ni.setRequirementId(oi.getRequirementId());
            ni.setCatalogFeatureId(oi.getCatalogFeatureId());
            ni.setFeatureName(oi.getFeatureName());
            ni.setPricingMethod(oi.getPricingMethod());
            ni.setQuantity(oi.getQuantity());
            ni.setComplexity(oi.getComplexity());
            ni.setRisk(oi.getRisk());
            ni.setBaseHours(oi.getBaseHours());
            ni.setComplexityMultiplier(oi.getComplexityMultiplier());
            ni.setRiskMultiplier(oi.getRiskMultiplier());
            ni.setEstimatedHours(oi.getEstimatedHours());
            ni.setHourlyRate(oi.getHourlyRate());
            ni.setUnitPrice(oi.getUnitPrice());
            ni.setLineTotal(oi.getLineTotal());
            ni.setOptionalItem(oi.isOptionalItem());
            ni.setIncluded(oi.isIncluded() && !excludedIds.contains(oi.getId()));
            ni.setDependenciesJson(oi.getDependenciesJson());
            ni.setUnknownFeature(oi.isUnknownFeature());
            newItems.add(ni);
        }

        List<String> depViolations = engine.validateDependencies(newItems);
        if (!depViolations.isEmpty()) {
            throw new QuotationValidationException(depViolations.get(0));
        }

        BigDecimal disc = body.get("revisedDiscountPercent") != null
                ? new BigDecimal(String.valueOf(body.get("revisedDiscountPercent")))
                : curVer.getDiscountPercent();
        engine.recalculateVersionTotals(newVer, newItems, snap, disc);

        curVer.setStatus("SUPERSEDED");
        versionRepo.save(curVer);
        versionRepo.save(newVer);
        itemRepo.saveAll(newItems);

        quot.setCurrentVersionId(newVerId);
        quot.setStatus("SENT_TO_CUSTOMER");
        quot.setUpdatedAt(Instant.now());
        quotRepo.save(quot);

        QuotationApprovalEntity app = new QuotationApprovalEntity();
        app.setId("app_" + UUID.randomUUID().toString().substring(0, 8));
        app.setQuotationId(quotationId);
        app.setVersionId(newVerId);
        app.setCompanyId(quot.getCompanyId());
        app.setReviewerId(principal.userId());
        app.setReviewerName(principal.name());
        app.setDecision("APPROVED");
        app.setReason("Approved revised v" + nextVerNum + ": " + message);
        approvalRepo.save(app);

        customerOffer.setStatus("ACCEPT".equalsIgnoreCase(action) ? "ACCEPTED" : "COUNTERED");
        offerRepo.save(customerOffer);

        CounterOfferEntity companyReply = new CounterOfferEntity();
        companyReply.setId("co_" + UUID.randomUUID().toString().substring(0, 8));
        companyReply.setNegotiationId(neg.getId());
        companyReply.setQuotationId(quotationId);
        companyReply.setVersionId(newVerId);
        companyReply.setSenderRole("COMPANY");
        companyReply.setSenderId(principal.userId());
        companyReply.setSenderName(principal.name());
        companyReply.setProposedBudget(newVer.getFinalAmount());
        companyReply.setRequestedDiscountPercent(disc);
        companyReply.setRequestedTimeline(newVer.getEstimatedDeliveryTimeline());
        companyReply.setMessage(message);
        companyReply.setStatus("PENDING");
        offerRepo.save(companyReply);

        notificationService.notifyUser(
                quot.getCustomerId(), null, "REVISED_QUOTATION_RECEIVED",
                "Revised Quotation " + quot.getQuotationNumber() + " (v" + nextVerNum + ")",
                message + " · New Total: ₹" + newVer.getFinalAmount(),
                "/customer/quotations/" + quot.getId()
        );

        return workflowService.buildQuotationDto(quot);
    }
}
