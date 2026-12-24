package com.quotewise.ai;

import com.quotewise.entity.CustomerProjectEntity;
import com.quotewise.entity.MessageEntity;
import com.quotewise.entity.ProjectRequirementEntity;

import java.util.List;

public interface AIProvider {
    record ExtractedDraft(
            String featureName, String description, String complexity,
            String risk, List<String> dependencies, boolean optionalFeature
    ) {}

    record SuggestionDraft(
            String featureName, String rationale, String recommendedComplexity,
            String recommendedRisk, List<String> dependencies
    ) {}

    record ChecklistItem(String key, String label, boolean completed, boolean critical, String detail) {}

    record AnalysisResult(
            String scenario,
            String replyMessage,
            String summary,
            int completenessScore,
            List<ChecklistItem> checklist,
            List<String> missingInformation,
            List<String> clarificationQuestions,
            List<String> ambiguities,
            List<ExtractedDraft> extractedRequirements,
            List<SuggestionDraft> suggestions
    ) {}

    String getMode();

    AnalysisResult analyzeConversation(
            CustomerProjectEntity project,
            List<MessageEntity> messages,
            List<ProjectRequirementEntity> existingRequirements,
            String latestCustomerMessage
    );

    List<String> assistNegotiation(String quotationNumber, double currentAmount, Double targetBudget, List<String> optionalFeatures);
}
