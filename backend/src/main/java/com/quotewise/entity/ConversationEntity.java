package com.quotewise.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "conversations")
public class ConversationEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "inquiry_id", nullable = false, length = 64)
    private String inquiryId;

    @Column(name = "project_id", nullable = false, length = 64)
    private String projectId;

    @Column(name = "customer_id", nullable = false, length = 64)
    private String customerId;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "unread_by_customer", nullable = false)
    private int unreadByCustomer = 0;

    @Column(name = "unread_by_company", nullable = false)
    private int unreadByCompany = 0;

    @Column(name = "scope_confirmed_by_customer", nullable = false)
    private boolean scopeConfirmedByCustomer = false;

    @Column(name = "documented_assumptions_json", columnDefinition = "TEXT")
    private String documentedAssumptionsJson;

    @Column(name = "last_message_at", nullable = false)
    private Instant lastMessageAt = Instant.now();

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getInquiryId() { return inquiryId; }
    public void setInquiryId(String inquiryId) { this.inquiryId = inquiryId; }
    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public int getUnreadByCustomer() { return unreadByCustomer; }
    public void setUnreadByCustomer(int unreadByCustomer) { this.unreadByCustomer = unreadByCustomer; }
    public int getUnreadByCompany() { return unreadByCompany; }
    public void setUnreadByCompany(int unreadByCompany) { this.unreadByCompany = unreadByCompany; }
    public boolean isScopeConfirmedByCustomer() { return scopeConfirmedByCustomer; }
    public void setScopeConfirmedByCustomer(boolean scopeConfirmedByCustomer) { this.scopeConfirmedByCustomer = scopeConfirmedByCustomer; }
    public String getDocumentedAssumptionsJson() { return documentedAssumptionsJson; }
    public void setDocumentedAssumptionsJson(String documentedAssumptionsJson) { this.documentedAssumptionsJson = documentedAssumptionsJson; }
    public Instant getLastMessageAt() { return lastMessageAt; }
    public void setLastMessageAt(Instant lastMessageAt) { this.lastMessageAt = lastMessageAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
