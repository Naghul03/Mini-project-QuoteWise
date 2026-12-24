package com.quotewise.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "requirement_suggestions")
public class RequirementSuggestionEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "conversation_id", nullable = false, length = 64)
    private String conversationId;

    @Column(name = "feature_name", nullable = false, length = 200)
    private String featureName;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String rationale;

    @Column(name = "recommended_complexity", nullable = false, length = 20)
    private String recommendedComplexity;

    @Column(name = "recommended_risk", nullable = false, length = 20)
    private String recommendedRisk;

    @Column(name = "dependencies_json", columnDefinition = "TEXT")
    private String dependenciesJson;

    @Column(nullable = false, length = 30)
    private String status = "PENDING";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }
    public String getFeatureName() { return featureName; }
    public void setFeatureName(String featureName) { this.featureName = featureName; }
    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }
    public String getRecommendedComplexity() { return recommendedComplexity; }
    public void setRecommendedComplexity(String recommendedComplexity) { this.recommendedComplexity = recommendedComplexity; }
    public String getRecommendedRisk() { return recommendedRisk; }
    public void setRecommendedRisk(String recommendedRisk) { this.recommendedRisk = recommendedRisk; }
    public String getDependenciesJson() { return dependenciesJson; }
    public void setDependenciesJson(String dependenciesJson) { this.dependenciesJson = dependenciesJson; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
