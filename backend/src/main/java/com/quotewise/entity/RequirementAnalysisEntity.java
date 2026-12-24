package com.quotewise.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "requirement_analyses")
public class RequirementAnalysisEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "conversation_id", nullable = false, unique = true, length = 64)
    private String conversationId;

    @Column(nullable = false, length = 180)
    private String scenario;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String summary;

    @Column(name = "completeness_score", nullable = false)
    private int completenessScore = 0;

    @Column(name = "checklist_json", nullable = false, columnDefinition = "TEXT")
    private String checklistJson;

    @Column(name = "missing_info_json", columnDefinition = "TEXT")
    private String missingInfoJson;

    @Column(name = "clarification_questions_json", columnDefinition = "TEXT")
    private String clarificationQuestionsJson;

    @Column(name = "ambiguities_json", columnDefinition = "TEXT")
    private String ambiguitiesJson;

    @Column(name = "is_simulated", nullable = false)
    private boolean simulated = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }
    public String getScenario() { return scenario; }
    public void setScenario(String scenario) { this.scenario = scenario; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public int getCompletenessScore() { return completenessScore; }
    public void setCompletenessScore(int completenessScore) { this.completenessScore = completenessScore; }
    public String getChecklistJson() { return checklistJson; }
    public void setChecklistJson(String checklistJson) { this.checklistJson = checklistJson; }
    public String getMissingInfoJson() { return missingInfoJson; }
    public void setMissingInfoJson(String missingInfoJson) { this.missingInfoJson = missingInfoJson; }
    public String getClarificationQuestionsJson() { return clarificationQuestionsJson; }
    public void setClarificationQuestionsJson(String clarificationQuestionsJson) { this.clarificationQuestionsJson = clarificationQuestionsJson; }
    public String getAmbiguitiesJson() { return ambiguitiesJson; }
    public void setAmbiguitiesJson(String ambiguitiesJson) { this.ambiguitiesJson = ambiguitiesJson; }
    public boolean isSimulated() { return simulated; }
    public void setSimulated(boolean simulated) { this.simulated = simulated; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
