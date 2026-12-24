package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "reviews")
public class ReviewEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "deal_id", nullable = false, unique = true, length = 64)
    private String dealId;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "customer_id", nullable = false, length = 64)
    private String customerId;

    @Column(name = "customer_name", nullable = false, length = 150)
    private String customerName;

    @Column(name = "project_title", nullable = false, length = 220)
    private String projectTitle;

    @Column(name = "overall_rating", nullable = false, precision = 3, scale = 2)
    private BigDecimal overallRating;

    @Column(name = "quality_of_work", nullable = false, precision = 3, scale = 2)
    private BigDecimal qualityOfWork;

    @Column(nullable = false, precision = 3, scale = 2)
    private BigDecimal communication;

    @Column(name = "pricing_transparency", nullable = false, precision = 3, scale = 2)
    private BigDecimal pricingTransparency;

    @Column(name = "timely_delivery", nullable = false, precision = 3, scale = 2)
    private BigDecimal timelyDelivery;

    @Column(name = "customer_support", nullable = false, precision = 3, scale = 2)
    private BigDecimal customerSupport;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String comment;

    @Column(nullable = false)
    private boolean reported = false;

    @Column(name = "report_reason", length = 400)
    private String reportReason;

    @Column(name = "moderation_status", nullable = false, length = 30)
    private String moderationStatus = "VISIBLE";

    @Column(name = "is_demo", nullable = false)
    private boolean demo = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getDealId() { return dealId; }
    public void setDealId(String dealId) { this.dealId = dealId; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getProjectTitle() { return projectTitle; }
    public void setProjectTitle(String projectTitle) { this.projectTitle = projectTitle; }
    public BigDecimal getOverallRating() { return overallRating; }
    public void setOverallRating(BigDecimal overallRating) { this.overallRating = overallRating; }
    public BigDecimal getQualityOfWork() { return qualityOfWork; }
    public void setQualityOfWork(BigDecimal qualityOfWork) { this.qualityOfWork = qualityOfWork; }
    public BigDecimal getCommunication() { return communication; }
    public void setCommunication(BigDecimal communication) { this.communication = communication; }
    public BigDecimal getPricingTransparency() { return pricingTransparency; }
    public void setPricingTransparency(BigDecimal pricingTransparency) { this.pricingTransparency = pricingTransparency; }
    public BigDecimal getTimelyDelivery() { return timelyDelivery; }
    public void setTimelyDelivery(BigDecimal timelyDelivery) { this.timelyDelivery = timelyDelivery; }
    public BigDecimal getCustomerSupport() { return customerSupport; }
    public void setCustomerSupport(BigDecimal customerSupport) { this.customerSupport = customerSupport; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public boolean isReported() { return reported; }
    public void setReported(boolean reported) { this.reported = reported; }
    public String getReportReason() { return reportReason; }
    public void setReportReason(String reportReason) { this.reportReason = reportReason; }
    public String getModerationStatus() { return moderationStatus; }
    public void setModerationStatus(String moderationStatus) { this.moderationStatus = moderationStatus; }
    public boolean isDemo() { return demo; }
    public void setDemo(boolean demo) { this.demo = demo; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
