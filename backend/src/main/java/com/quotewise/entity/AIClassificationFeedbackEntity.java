package com.quotewise.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ai_classification_feedback")
public class AIClassificationFeedbackEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "requirement_id", nullable = false, length = 64)
    private String requirementId;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(name = "feature_name", nullable = false, length = 200)
    private String featureName;

    @Column(name = "feature_description", columnDefinition = "TEXT")
    private String featureDescription;

    @Column(name = "original_complexity", nullable = false, length = 20)
    private String originalComplexity;

    @Column(name = "corrected_complexity", nullable = false, length = 20)
    private String correctedComplexity;

    @Column(name = "original_risk", nullable = false, length = 20)
    private String originalRisk;

    @Column(name = "corrected_risk", nullable = false, length = 20)
    private String correctedRisk;

    @Column(name = "correction_reason", length = 500)
    private String correctionReason;

    @Column(name = "corrected_by", nullable = false, length = 150)
    private String correctedBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getRequirementId() { return requirementId; }
    public void setRequirementId(String requirementId) { this.requirementId = requirementId; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getFeatureName() { return featureName; }
    public void setFeatureName(String featureName) { this.featureName = featureName; }
    public String getFeatureDescription() { return featureDescription; }
    public void setFeatureDescription(String featureDescription) { this.featureDescription = featureDescription; }
    public String getOriginalComplexity() { return originalComplexity; }
    public void setOriginalComplexity(String originalComplexity) { this.originalComplexity = originalComplexity; }
    public String getCorrectedComplexity() { return correctedComplexity; }
    public void setCorrectedComplexity(String correctedComplexity) { this.correctedComplexity = correctedComplexity; }
    public String getOriginalRisk() { return originalRisk; }
    public void setOriginalRisk(String originalRisk) { this.originalRisk = originalRisk; }
    public String getCorrectedRisk() { return correctedRisk; }
    public void setCorrectedRisk(String correctedRisk) { this.correctedRisk = correctedRisk; }
    public String getCorrectionReason() { return correctionReason; }
    public void setCorrectionReason(String correctionReason) { this.correctionReason = correctionReason; }
    public String getCorrectedBy() { return correctedBy; }
    public void setCorrectedBy(String correctedBy) { this.correctedBy = correctedBy; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
