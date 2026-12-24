package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "project_requirements")
public class ProjectRequirementEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "conversation_id", nullable = false, length = 64)
    private String conversationId;

    @Column(name = "project_id", nullable = false, length = 64)
    private String projectId;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "feature_name", nullable = false, length = 200)
    private String featureName;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "source_message_id", length = 64)
    private String sourceMessageId;

    @Column(nullable = false, length = 40)
    private String status; // REQUESTED, SUGGESTED, CONFIRMED, DECLINED, NEEDS_CLARIFICATION, OUT_OF_SCOPE

    @Column(nullable = false, length = 20)
    private String complexity; // SMALL, MEDIUM, LARGE

    @Column(nullable = false, length = 20)
    private String risk; // LOW, MEDIUM, HIGH

    @Column(name = "dependencies_json", columnDefinition = "TEXT")
    private String dependenciesJson;

    @Column(name = "human_corrected", nullable = false)
    private boolean humanCorrected = false;

    @Column(name = "human_correction_note", length = 400)
    private String humanCorrectionNote;

    @Column(name = "optional_feature", nullable = false)
    private boolean optionalFeature = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }
    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getFeatureName() { return featureName; }
    public void setFeatureName(String featureName) { this.featureName = featureName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getSourceMessageId() { return sourceMessageId; }
    public void setSourceMessageId(String sourceMessageId) { this.sourceMessageId = sourceMessageId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getComplexity() { return complexity; }
    public void setComplexity(String complexity) { this.complexity = complexity; }
    public String getRisk() { return risk; }
    public void setRisk(String risk) { this.risk = risk; }
    public String getDependenciesJson() { return dependenciesJson; }
    public void setDependenciesJson(String dependenciesJson) { this.dependenciesJson = dependenciesJson; }
    public boolean isHumanCorrected() { return humanCorrected; }
    public void setHumanCorrected(boolean humanCorrected) { this.humanCorrected = humanCorrected; }
    public String getHumanCorrectionNote() { return humanCorrectionNote; }
    public void setHumanCorrectionNote(String humanCorrectionNote) { this.humanCorrectionNote = humanCorrectionNote; }
    public boolean isOptionalFeature() { return optionalFeature; }
    public void setOptionalFeature(boolean optionalFeature) { this.optionalFeature = optionalFeature; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
