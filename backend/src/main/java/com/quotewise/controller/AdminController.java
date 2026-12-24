package com.quotewise.controller;

import com.quotewise.entity.*;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('PLATFORM_ADMIN')")
public class AdminController {

    private final CompanyRepository companyRepo;
    private final CompanyVerificationRepository verificationRepo;
    private final UserRepository userRepo;
    private final ReviewRepository reviewRepo;
    private final QuotationRepository quotRepo;
    private final DealRepository dealRepo;
    private final AuditLogRepository auditRepo;
    private final DealAndReviewController dealHelper;

    public AdminController(
            CompanyRepository companyRepo, CompanyVerificationRepository verificationRepo,
            UserRepository userRepo, ReviewRepository reviewRepo,
            QuotationRepository quotRepo, DealRepository dealRepo,
            AuditLogRepository auditRepo, DealAndReviewController dealHelper
    ) {
        this.companyRepo = companyRepo;
        this.verificationRepo = verificationRepo;
        this.userRepo = userRepo;
        this.reviewRepo = reviewRepo;
        this.quotRepo = quotRepo;
        this.dealRepo = dealRepo;
        this.auditRepo = auditRepo;
        this.dealHelper = dealHelper;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        List<CompanyEntity> companies = companyRepo.findAll();
        return Map.of(
                "companies", companies,
                "users", userRepo.findAll().stream().map(com.quotewise.service.AuthService::toDto).toList(),
                "flaggedReviews", reviewRepo.findByReportedTrueOrModerationStatus("HIDDEN"),
                "totalQuotations", quotRepo.count(),
                "totalDeals", dealRepo.count()
        );
    }

    @PostMapping("/companies/{companyId}/verify")
    @Transactional
    public CompanyEntity verifyCompany(
            @PathVariable String companyId,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestParam String status,
            @RequestParam(required = false) String notes
    ) {
        CompanyEntity c = companyRepo.findById(companyId).orElseThrow();
        String prev = c.getVerificationStatus();
        c.setVerificationStatus(status);
        c.setUpdatedAt(Instant.now());
        companyRepo.save(c);

        CompanyVerificationEntity v = new CompanyVerificationEntity();
        v.setId("cv_" + UUID.randomUUID().toString().substring(0, 8));
        v.setCompanyId(companyId);
        v.setStatus(status);
        v.setReviewedBy(principal.userId());
        v.setNotes(notes);
        v.setReviewedAt(Instant.now());
        verificationRepo.save(v);

        recordAudit("COMPANY", companyId, "verificationStatus", prev, status, principal.name(), notes);
        return c;
    }

    @PostMapping("/companies/{companyId}/suspend")
    @Transactional
    public CompanyEntity toggleSuspend(
            @PathVariable String companyId,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) {
        CompanyEntity c = companyRepo.findById(companyId).orElseThrow();
        String prev = c.getProfileStatus();
        String next = "SUSPENDED".equals(prev) ? "PUBLISHED" : "SUSPENDED";
        c.setProfileStatus(next);
        c.setUpdatedAt(Instant.now());
        companyRepo.save(c);
        recordAudit("COMPANY", companyId, "profileStatus", prev, next, principal.name(), "Platform moderation action");
        return c;
    }

    @PostMapping("/users/{userId}/toggle-status")
    @Transactional
    public Map<String, Object> toggleUserStatus(
            @PathVariable String userId,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) {
        UserEntity u = userRepo.findById(userId).orElseThrow();
        if ("PLATFORM_ADMIN".equals(u.getRole())) {
            throw new IllegalArgumentException("Cannot suspend Platform Administrator.");
        }
        String prev = u.getStatus();
        String next = "ACTIVE".equals(prev) ? "SUSPENDED" : "ACTIVE";
        u.setStatus(next);
        u.setUpdatedAt(Instant.now());
        userRepo.save(u);
        recordAudit("COMPANY", u.getCompanyId(), "userStatus:" + u.getEmail(), prev, next, principal.name(), "User moderation");
        return Map.of("userId", userId, "status", next);
    }

    @PostMapping("/reviews/{reviewId}/moderate")
    @Transactional
    public ReviewEntity moderateReview(
            @PathVariable String reviewId,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestParam String moderationStatus
    ) {
        ReviewEntity r = reviewRepo.findById(reviewId).orElseThrow();
        String prev = r.getModerationStatus();
        r.setModerationStatus(moderationStatus);
        r.setReported(false);
        r.setUpdatedAt(Instant.now());
        reviewRepo.save(r);
        dealHelper.recomputeCompanyStats(r.getCompanyId());
        recordAudit("REVIEW", reviewId, "moderationStatus", prev, moderationStatus, principal.name(), "Review moderation");
        return r;
    }

    private void recordAudit(String type, String entityId, String field, String prev, String next, String by, String reason) {
        AuditLogEntity log = new AuditLogEntity();
        log.setId("aud_" + UUID.randomUUID().toString().substring(0, 8));
        log.setEntityType(type);
        log.setEntityId(entityId);
        log.setFieldName(field);
        log.setPreviousValue(prev);
        log.setNewValue(next);
        log.setModifiedBy(by);
        log.setReason(reason);
        auditRepo.save(log);
    }
}
