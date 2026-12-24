package com.quotewise.controller;

import com.quotewise.entity.*;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.exception.TenantAccessDeniedException;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.security.TenantAccessGuard;
import com.quotewise.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api")
public class DealAndReviewController {

    private final DealRepository dealRepo;
    private final ServiceCompletionRepository completionRepo;
    private final ReviewRepository reviewRepo;
    private final CompanyRepository companyRepo;
    private final QuotationRepository quotRepo;
    private final QuotationVersionRepository versionRepo;
    private final QuotationItemRepository itemRepo;
    private final CompanyInquiryRepository inquiryRepo;
    private final ConversationRepository convRepo;
    private final AIClassificationFeedbackRepository aiFeedbackRepo;
    private final NotificationService notificationService;
    private final TenantAccessGuard guard;

    public DealAndReviewController(
            DealRepository dealRepo, ServiceCompletionRepository completionRepo,
            ReviewRepository reviewRepo, CompanyRepository companyRepo,
            QuotationRepository quotRepo, QuotationVersionRepository versionRepo,
            QuotationItemRepository itemRepo, CompanyInquiryRepository inquiryRepo,
            ConversationRepository convRepo, AIClassificationFeedbackRepository aiFeedbackRepo,
            NotificationService notificationService, TenantAccessGuard guard
    ) {
        this.dealRepo = dealRepo;
        this.completionRepo = completionRepo;
        this.reviewRepo = reviewRepo;
        this.companyRepo = companyRepo;
        this.quotRepo = quotRepo;
        this.versionRepo = versionRepo;
        this.itemRepo = itemRepo;
        this.inquiryRepo = inquiryRepo;
        this.convRepo = convRepo;
        this.aiFeedbackRepo = aiFeedbackRepo;
        this.notificationService = notificationService;
        this.guard = guard;
    }

    @GetMapping("/deals")
    public List<DealEntity> listDeals(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        if ("CUSTOMER".equals(principal.role())) {
            return dealRepo.findByCustomerIdOrderByConfirmedAtDesc(principal.userId());
        }
        return dealRepo.findByCompanyIdOrderByConfirmedAtDesc(principal.companyId());
    }

    @PostMapping("/deals/{dealId}/lifecycle")
    @Transactional
    public DealEntity updateLifecycle(
            @PathVariable String dealId,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestParam String nextStatus
    ) {
        DealEntity deal = dealRepo.findById(dealId)
                .orElseThrow(() -> new QuotationValidationException("Deal not found."));

        boolean isCustomer = "CUSTOMER".equals(principal.role()) && principal.userId().equals(deal.getCustomerId());
        boolean isCompany = principal.companyId() != null && principal.companyId().equals(deal.getCompanyId());
        if (!isCustomer && !isCompany) {
            throw new TenantAccessDeniedException("Unauthorized deal update.");
        }

        // Enforce completion rules: company requests completion, customer confirms completion
        if ("COMPLETION_REQUESTED".equals(nextStatus) && !isCompany) {
            throw new QuotationValidationException("Only the service company can request completion.");
        }
        if ("COMPLETED".equals(nextStatus) && !isCustomer && !isCompany) {
            throw new QuotationValidationException("Unauthorized completion confirmation.");
        }

        deal.setLifecycleStatus(nextStatus);
        ServiceCompletionEntity comp = completionRepo.findByDealId(dealId).orElseGet(() -> {
            ServiceCompletionEntity sc = new ServiceCompletionEntity();
            sc.setId("sc_" + UUID.randomUUID().toString().substring(0, 8));
            sc.setDealId(dealId);
            return sc;
        });

        if ("COMPLETION_REQUESTED".equals(nextStatus)) {
            comp.setRequestedBy(principal.userId());
            comp.setRequestedAt(Instant.now());
            notificationService.notifyUser(
                    deal.getCustomerId(), null, "COMPLETION_CONFIRMATION",
                    "Completion Confirmation Requested",
                    "Please review & confirm service completion for \"" + deal.getProjectTitle() + "\".",
                    "/customer/deals"
            );
        } else if ("COMPLETED".equals(nextStatus)) {
            deal.setCompletedAt(Instant.now());
            comp.setConfirmedBy(principal.userId());
            comp.setConfirmedAt(Instant.now());
            recomputeCompanyStats(deal.getCompanyId());
            notificationService.notifyUser(
                    deal.getCustomerId(), null, "COMPLETION_CONFIRMATION",
                    "Service Completed — Leave a Verified Review",
                    "\"" + deal.getProjectTitle() + "\" is complete. You can now submit a verified review.",
                    "/customer/reviews"
            );
        }
        completionRepo.save(comp);
        return dealRepo.save(deal);
    }

    @GetMapping("/reviews/mine")
    public List<ReviewEntity> myReviews(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        if ("CUSTOMER".equals(principal.role())) {
            return reviewRepo.findByCustomerIdOrderByCreatedAtDesc(principal.userId());
        }
        return reviewRepo.findByCompanyIdAndModerationStatusOrderByCreatedAtDesc(principal.companyId(), "VISIBLE");
    }

    @PostMapping("/reviews")
    @Transactional
    public ReviewEntity submitReview(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        String dealId = String.valueOf(body.get("dealId"));
        DealEntity deal = dealRepo.findById(dealId)
                .orElseThrow(() -> new QuotationValidationException("Deal not found."));
        guard.assertCustomerAccess(principal.userId(), deal.getCustomerId());

        if (!"COMPLETED".equalsIgnoreCase(deal.getLifecycleStatus())) {
            throw new QuotationValidationException("Verified reviews require service completion confirmation first.");
        }
        if (reviewRepo.findByDealId(dealId).isPresent()) {
            throw new QuotationValidationException("A review has already been submitted for this completed deal.");
        }

        BigDecimal[] scores = extractCategoryScores(body);
        BigDecimal q = scores[0];
        BigDecimal c = scores[1];
        BigDecimal p = scores[2];
        BigDecimal t = scores[3];
        BigDecimal s = scores[4];
        BigDecimal overall = q.add(c).add(p).add(t).add(s)
                .divide(new BigDecimal("5"), 2, RoundingMode.HALF_UP);

        ReviewEntity rev = new ReviewEntity();
        rev.setId("rev_" + UUID.randomUUID().toString().substring(0, 8));
        rev.setDealId(dealId);
        rev.setCompanyId(deal.getCompanyId());
        rev.setCustomerId(principal.userId());
        rev.setCustomerName(principal.name());
        rev.setProjectTitle(deal.getProjectTitle());
        rev.setOverallRating(overall);
        rev.setQualityOfWork(q);
        rev.setCommunication(c);
        rev.setPricingTransparency(p);
        rev.setTimelyDelivery(t);
        rev.setCustomerSupport(s);
        rev.setComment(String.valueOf(body.get("comment")).trim());
        rev.setDemo(false);
        ReviewEntity saved = reviewRepo.save(rev);

        recomputeCompanyStats(deal.getCompanyId());
        return saved;
    }

    @PutMapping("/reviews/{id}")
    @Transactional
    public ReviewEntity editReview(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        ReviewEntity rev = reviewRepo.findById(id).orElseThrow();
        guard.assertCustomerAccess(principal.userId(), rev.getCustomerId());

        BigDecimal[] scores = extractCategoryScores(body);
        BigDecimal q = scores[0];
        BigDecimal c = scores[1];
        BigDecimal p = scores[2];
        BigDecimal t = scores[3];
        BigDecimal s = scores[4];
        BigDecimal overall = q.add(c).add(p).add(t).add(s)
                .divide(new BigDecimal("5"), 2, RoundingMode.HALF_UP);

        rev.setOverallRating(overall);
        rev.setQualityOfWork(q);
        rev.setCommunication(c);
        rev.setPricingTransparency(p);
        rev.setTimelyDelivery(t);
        rev.setCustomerSupport(s);
        rev.setComment(String.valueOf(body.get("comment")).trim());
        rev.setUpdatedAt(Instant.now());
        ReviewEntity saved = reviewRepo.save(rev);
        recomputeCompanyStats(rev.getCompanyId());
        return saved;
    }

    private BigDecimal[] extractCategoryScores(Map<String, Object> body) {
        Map<?, ?> source = body.get("categories") instanceof Map<?, ?> nested ? nested : body;
        String[] keys = {"qualityOfWork", "communication", "pricingTransparency", "timelyDelivery", "customerSupport"};
        BigDecimal[] out = new BigDecimal[keys.length];
        for (int i = 0; i < keys.length; i++) {
            Object raw = source.get(keys[i]);
            if (raw == null) {
                throw new QuotationValidationException("Missing rating category: " + keys[i]);
            }
            BigDecimal val = new BigDecimal(String.valueOf(raw));
            if (val.compareTo(BigDecimal.ONE) < 0 || val.compareTo(new BigDecimal("5")) > 0) {
                throw new QuotationValidationException("Rating must be between 1 and 5 for: " + keys[i]);
            }
            out[i] = val;
        }
        return out;
    }

    @PostMapping("/reviews/{id}/report")
    public ReviewEntity reportReview(
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        ReviewEntity rev = reviewRepo.findById(id).orElseThrow();
        rev.setReported(true);
        rev.setReportReason(body.getOrDefault("reason", "Reported for moderation"));
        return reviewRepo.save(rev);
    }

    @GetMapping("/analytics/company")
    public Map<String, Object> companyAnalytics(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        guard.assertCompanyTenantAccess(principal.companyId(), principal.companyId());
        String companyId = principal.companyId();

        List<CompanyInquiryEntity> inqs = inquiryRepo.findByCompanyIdOrderByCreatedAtDesc(companyId);
        List<ConversationEntity> convs = convRepo.findByCompanyIdOrderByLastMessageAtDesc(companyId);
        List<QuotationEntity> quots = quotRepo.findByCompanyIdOrderByUpdatedAtDesc(companyId);
        List<ReviewEntity> revs = reviewRepo.findByCompanyIdAndModerationStatusOrderByCreatedAtDesc(companyId, "VISIBLE");
        List<AIClassificationFeedbackEntity> feedbacks = aiFeedbackRepo.findByCompanyIdOrderByCreatedAtDesc(companyId);

        long pending = quots.stream().filter(q -> List.of("DRAFT", "PENDING_REVIEW", "REVISION_REQUESTED").contains(q.getStatus())).count();
        long accepted = quots.stream().filter(q -> "ACCEPTED_BY_CUSTOMER".equals(q.getStatus())).count();
        long rejected = quots.stream().filter(q -> List.of("REJECTED_BY_CUSTOMER", "REJECTED_BY_COMPANY").contains(q.getStatus())).count();
        long decided = accepted + rejected;
        int conversionRate = decided > 0 ? (int) Math.round((accepted * 100.0) / decided) : 0;

        BigDecimal totalValue = BigDecimal.ZERO;
        Map<String, Map<String, Object>> monthlyMap = new LinkedHashMap<>();
        Map<String, Integer> featureCounts = new HashMap<>();
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("MMM yyyy").withZone(ZoneId.of("Asia/Kolkata"));

        for (QuotationEntity q : quots) {
            QuotationVersionEntity v = q.getCurrentVersionId() == null ? null
                    : versionRepo.findById(q.getCurrentVersionId()).orElse(null);
            BigDecimal val = v == null ? BigDecimal.ZERO : v.getFinalAmount();
            totalValue = totalValue.add(val);

            String month = monthFmt.format(q.getCreatedAt());
            Map<String, Object> bucket = monthlyMap.computeIfAbsent(month, k -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("month", k);
                m.put("generated", 0);
                m.put("accepted", 0);
                m.put("rejected", 0);
                m.put("value", BigDecimal.ZERO);
                return m;
            });
            bucket.put("generated", ((int) bucket.get("generated")) + 1);
            bucket.put("value", ((BigDecimal) bucket.get("value")).add(val));
            if ("ACCEPTED_BY_CUSTOMER".equals(q.getStatus())) {
                bucket.put("accepted", ((int) bucket.get("accepted")) + 1);
            }
            if (List.of("REJECTED_BY_CUSTOMER", "REJECTED_BY_COMPANY").contains(q.getStatus())) {
                bucket.put("rejected", ((int) bucket.get("rejected")) + 1);
            }
            if (v != null) {
                for (QuotationItemEntity item : itemRepo.findByVersionId(v.getId())) {
                    if (item.isIncluded()) {
                        featureCounts.merge(item.getFeatureName(), 1, Integer::sum);
                    }
                }
            }
        }

        BigDecimal avgValue = quots.isEmpty() ? BigDecimal.ZERO
                : totalValue.divide(BigDecimal.valueOf(quots.size()), 2, RoundingMode.HALF_UP);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("totalInquiries", inqs.size());
        res.put("activeConversations", convs.size());
        res.put("quotationsGenerated", quots.size());
        res.put("pendingApprovals", pending);
        res.put("acceptedProposals", accepted);
        res.put("rejectedProposals", rejected);
        res.put("conversionRate", conversionRate);
        res.put("avgQuotationValue", avgValue);
        res.put("monthlyData", monthlyMap.values());
        res.put("popularFeatures", featureCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(e -> Map.of("name", e.getKey(), "count", e.getValue()))
                .toList());
        res.put("reviewsCount", revs.size());
        res.put("aiFeedbacks", feedbacks);
        return res;
    }

    public void recomputeCompanyStats(String companyId) {
        CompanyEntity comp = companyRepo.findById(companyId).orElse(null);
        if (comp == null) return;
        // Real companies never mix demo reviews into their rating
        List<ReviewEntity> eligible = reviewRepo.findByCompanyIdAndModerationStatusOrderByCreatedAtDesc(companyId, "VISIBLE")
                .stream()
                .filter(r -> comp.isDemo() || !r.isDemo())
                .toList();

        int completedDeals = (int) dealRepo.findByCompanyIdOrderByConfirmedAtDesc(companyId).stream()
                .filter(d -> "COMPLETED".equals(d.getLifecycleStatus()))
                .filter(d -> comp.isDemo() || !d.isDemo())
                .count();

        comp.setCompletedDealsCount(completedDeals);
        if (eligible.isEmpty()) {
            comp.setAverageRating(null);
            comp.setReviewCount(0);
        } else {
            BigDecimal sum = eligible.stream().map(ReviewEntity::getOverallRating).reduce(BigDecimal.ZERO, BigDecimal::add);
            comp.setAverageRating(sum.divide(BigDecimal.valueOf(eligible.size()), 2, RoundingMode.HALF_UP));
            comp.setReviewCount(eligible.size());
            comp.setNewCompany(false);
        }
        comp.setUpdatedAt(Instant.now());
        companyRepo.save(comp);
    }
}
