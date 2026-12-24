package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "counter_offers")
public class CounterOfferEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "negotiation_id", nullable = false, length = 64)
    private String negotiationId;

    @Column(name = "quotation_id", nullable = false, length = 64)
    private String quotationId;

    @Column(name = "version_id", nullable = false, length = 64)
    private String versionId;

    @Column(name = "sender_role", nullable = false, length = 30)
    private String senderRole;

    @Column(name = "sender_id", nullable = false, length = 64)
    private String senderId;

    @Column(name = "sender_name", nullable = false, length = 150)
    private String senderName;

    @Column(name = "proposed_budget", precision = 14, scale = 2)
    private BigDecimal proposedBudget;

    @Column(name = "requested_discount_percent", precision = 5, scale = 2)
    private BigDecimal requestedDiscountPercent;

    @Column(name = "requested_timeline", length = 120)
    private String requestedTimeline;

    @Column(name = "removed_optional_ids_json", columnDefinition = "TEXT")
    private String removedOptionalIdsJson;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "ai_suggestions_json", columnDefinition = "TEXT")
    private String aiSuggestionsJson;

    @Column(nullable = false, length = 30)
    private String status = "PENDING";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getNegotiationId() { return negotiationId; }
    public void setNegotiationId(String negotiationId) { this.negotiationId = negotiationId; }
    public String getQuotationId() { return quotationId; }
    public void setQuotationId(String quotationId) { this.quotationId = quotationId; }
    public String getVersionId() { return versionId; }
    public void setVersionId(String versionId) { this.versionId = versionId; }
    public String getSenderRole() { return senderRole; }
    public void setSenderRole(String senderRole) { this.senderRole = senderRole; }
    public String getSenderId() { return senderId; }
    public void setSenderId(String senderId) { this.senderId = senderId; }
    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }
    public BigDecimal getProposedBudget() { return proposedBudget; }
    public void setProposedBudget(BigDecimal proposedBudget) { this.proposedBudget = proposedBudget; }
    public BigDecimal getRequestedDiscountPercent() { return requestedDiscountPercent; }
    public void setRequestedDiscountPercent(BigDecimal requestedDiscountPercent) { this.requestedDiscountPercent = requestedDiscountPercent; }
    public String getRequestedTimeline() { return requestedTimeline; }
    public void setRequestedTimeline(String requestedTimeline) { this.requestedTimeline = requestedTimeline; }
    public String getRemovedOptionalIdsJson() { return removedOptionalIdsJson; }
    public void setRemovedOptionalIdsJson(String removedOptionalIdsJson) { this.removedOptionalIdsJson = removedOptionalIdsJson; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getAiSuggestionsJson() { return aiSuggestionsJson; }
    public void setAiSuggestionsJson(String aiSuggestionsJson) { this.aiSuggestionsJson = aiSuggestionsJson; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
