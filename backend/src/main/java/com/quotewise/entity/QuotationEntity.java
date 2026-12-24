package com.quotewise.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "quotations")
public class QuotationEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "quotation_number", nullable = false, unique = true, length = 40)
    private String quotationNumber;

    @Column(name = "inquiry_id", nullable = false, length = 64)
    private String inquiryId;

    @Column(name = "project_id", nullable = false, length = 64)
    private String projectId;

    @Column(name = "customer_id", nullable = false, length = 64)
    private String customerId;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "conversation_id", nullable = false, length = 64)
    private String conversationId;

    @Column(name = "project_title", nullable = false, length = 220)
    private String projectTitle;

    @Column(name = "project_scope", nullable = false, columnDefinition = "TEXT")
    private String projectScope;

    @Column(name = "current_version_id", length = 64)
    private String currentVersionId;

    @Column(nullable = false, length = 40)
    private String status = "DRAFT";

    @Column(name = "customer_decision_note", length = 500)
    private String customerDecisionNote;

    @Column(name = "is_demo", nullable = false)
    private boolean demo = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getQuotationNumber() { return quotationNumber; }
    public void setQuotationNumber(String quotationNumber) { this.quotationNumber = quotationNumber; }
    public String getInquiryId() { return inquiryId; }
    public void setInquiryId(String inquiryId) { this.inquiryId = inquiryId; }
    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }
    public String getProjectTitle() { return projectTitle; }
    public void setProjectTitle(String projectTitle) { this.projectTitle = projectTitle; }
    public String getProjectScope() { return projectScope; }
    public void setProjectScope(String projectScope) { this.projectScope = projectScope; }
    public String getCurrentVersionId() { return currentVersionId; }
    public void setCurrentVersionId(String currentVersionId) { this.currentVersionId = currentVersionId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCustomerDecisionNote() { return customerDecisionNote; }
    public void setCustomerDecisionNote(String customerDecisionNote) { this.customerDecisionNote = customerDecisionNote; }
    public boolean isDemo() { return demo; }
    public void setDemo(boolean demo) { this.demo = demo; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
