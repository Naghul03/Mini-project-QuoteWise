package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "deals")
public class DealEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "quotation_id", nullable = false, unique = true, length = 64)
    private String quotationId;

    @Column(name = "accepted_version_id", nullable = false, length = 64)
    private String acceptedVersionId;

    @Column(name = "accepted_version_number", nullable = false)
    private int acceptedVersionNumber;

    @Column(name = "inquiry_id", nullable = false, length = 64)
    private String inquiryId;

    @Column(name = "project_id", nullable = false, length = 64)
    private String projectId;

    @Column(name = "customer_id", nullable = false, length = 64)
    private String customerId;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "project_title", nullable = false, length = 220)
    private String projectTitle;

    @Column(name = "agreed_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal agreedAmount;

    @Column(nullable = false, length = 10)
    private String currency = "INR";

    @Column(name = "agreed_timeline", nullable = false, length = 150)
    private String agreedTimeline;

    @Column(name = "confirmed_scope_json", columnDefinition = "TEXT")
    private String confirmedScopeJson;

    @Column(name = "lifecycle_status", nullable = false, length = 40)
    private String lifecycleStatus = "DEAL_CONFIRMED"; // DEAL_CONFIRMED, WORK_IN_PROGRESS, COMPLETION_REQUESTED, COMPLETED, CANCELLED

    @Column(name = "is_demo", nullable = false)
    private boolean demo = false;

    @Column(name = "confirmed_at", nullable = false)
    private Instant confirmedAt = Instant.now();

    @Column(name = "completed_at")
    private Instant completedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getQuotationId() { return quotationId; }
    public void setQuotationId(String quotationId) { this.quotationId = quotationId; }
    public String getAcceptedVersionId() { return acceptedVersionId; }
    public void setAcceptedVersionId(String acceptedVersionId) { this.acceptedVersionId = acceptedVersionId; }
    public int getAcceptedVersionNumber() { return acceptedVersionNumber; }
    public void setAcceptedVersionNumber(int acceptedVersionNumber) { this.acceptedVersionNumber = acceptedVersionNumber; }
    public String getInquiryId() { return inquiryId; }
    public void setInquiryId(String inquiryId) { this.inquiryId = inquiryId; }
    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getProjectTitle() { return projectTitle; }
    public void setProjectTitle(String projectTitle) { this.projectTitle = projectTitle; }
    public BigDecimal getAgreedAmount() { return agreedAmount; }
    public void setAgreedAmount(BigDecimal agreedAmount) { this.agreedAmount = agreedAmount; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getAgreedTimeline() { return agreedTimeline; }
    public void setAgreedTimeline(String agreedTimeline) { this.agreedTimeline = agreedTimeline; }
    public String getConfirmedScopeJson() { return confirmedScopeJson; }
    public void setConfirmedScopeJson(String confirmedScopeJson) { this.confirmedScopeJson = confirmedScopeJson; }
    public String getLifecycleStatus() { return lifecycleStatus; }
    public void setLifecycleStatus(String lifecycleStatus) { this.lifecycleStatus = lifecycleStatus; }
    public boolean isDemo() { return demo; }
    public void setDemo(boolean demo) { this.demo = demo; }
    public Instant getConfirmedAt() { return confirmedAt; }
    public void setConfirmedAt(Instant confirmedAt) { this.confirmedAt = confirmedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
