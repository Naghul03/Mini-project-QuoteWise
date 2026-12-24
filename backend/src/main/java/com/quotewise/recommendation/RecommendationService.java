package com.quotewise.recommendation;

import com.quotewise.entity.CompanyEntity;
import com.quotewise.entity.CompanyServiceEntity;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Abstraction for company search & ranking so deterministic keyword matching
 * can later be swapped with vector embeddings + cosine similarity.
 */
public interface RecommendationService {
    record ScoreBreakdown(double relevance, double ratings, double experience, double availability, double budget) {}
    record RankedCompany(
            CompanyEntity company,
            List<CompanyServiceEntity> services,
            double totalScore,
            ScoreBreakdown breakdown,
            Double smoothedRating,
            List<String> matchedTerms,
            String matchExplanation
    ) {}

    List<RankedCompany> rankCompanies(
            List<CompanyEntity> companies,
            Map<String, List<CompanyServiceEntity>> servicesByCompany,
            String query,
            String serviceCategory,
            BigDecimal budgetMax
    );
}
