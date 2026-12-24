package com.quotewise.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "quotation_approvals")
public class QuotationApprovalEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "quotation_id", nullable = false, length = 64)
    private String quotationId;

    @Column(name = "version_id", nullable = false, length = 64)
    private String versionId;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "reviewer_id", nullable = false, length = 64)
    private String reviewerId;

    @Column(name = "reviewer_name", nullable = false, length = 150)
    private String reviewerName;

    @Column(nullable = false, length = 40)
    private String decision;

    @Column(length = 500)
    private String reason;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getQuotationId() { return quotationId; }
    public void setQuotationId(String quotationId) { this.quotationId = quotationId; }
    public String getVersionId() { return versionId; }
    public void setVersionId(String versionId) { this.versionId = versionId; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getReviewerId() { return reviewerId; }
    public void setReviewerId(String reviewerId) { this.reviewerId = reviewerId; }
    public String getReviewerName() { return reviewerName; }
    public void setReviewerName(String reviewerName) { this.reviewerName = reviewerName; }
    public String getDecision() { return decision; }
    public void setDecision(String decision) { this.decision = decision; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
