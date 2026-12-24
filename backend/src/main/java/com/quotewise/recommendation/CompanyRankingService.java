package com.quotewise.recommendation;

import com.quotewise.entity.CompanyEntity;
import com.quotewise.entity.CompanyServiceEntity;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

@Service
public class CompanyRankingService implements RecommendationService {

    private static final Set<String> STOP_WORDS = Set.of(
            "i", "want", "need", "for", "my", "a", "an", "the", "to", "and", "with",
            "in", "of", "system", "application", "platform", "software", "develop",
            "build", "create", "company", "website", "business"
    );

    public Double computeSmoothedRating(BigDecimal averageRating, int reviewCount) {
        if (averageRating == null || reviewCount <= 0) {
            return null; // Never assign 0 stars to newly registered companies
        }
        double priorMean = 4.0;
        double priorWeight = 3.0;
        double smoothed = (reviewCount / (reviewCount + priorWeight)) * averageRating.doubleValue()
                + (priorWeight / (reviewCount + priorWeight)) * priorMean;
        return Math.round(smoothed * 100.0) / 100.0;
    }

    @Override
    public List<RankedCompany> rankCompanies(
            List<CompanyEntity> companies,
            Map<String, List<CompanyServiceEntity>> servicesByCompany,
            String query,
            String serviceCategory,
            BigDecimal budgetMax
    ) {
        List<String> keywords = extractKeywords(query);

        return companies.stream()
                .filter(c -> "PUBLISHED".equalsIgnoreCase(c.getProfileStatus()))
                .filter(c -> !"VERIFICATION_REJECTED".equalsIgnoreCase(c.getVerificationStatus()))
                .map(c -> {
                    List<CompanyServiceEntity> srvs = servicesByCompany.getOrDefault(c.getId(), List.of());
                    StringBuilder corpusBuilder = new StringBuilder();
                    corpusBuilder.append(c.getName()).append(' ')
                            .append(c.getTagline()).append(' ')
                            .append(c.getDescription()).append(' ')
                            .append(c.getCity()).append(' ').append(c.getState()).append(' ')
                            .append(c.getTechnologiesJson() == null ? "" : c.getTechnologiesJson()).append(' ');
                    for (CompanyServiceEntity s : srvs) {
                        corpusBuilder.append(s.getName()).append(' ')
                                .append(s.getCategory()).append(' ')
                                .append(s.getDescription()).append(' ')
                                .append(s.getTagsJson() == null ? "" : s.getTagsJson()).append(' ');
                    }
                    String corpus = corpusBuilder.toString().toLowerCase();

                    List<String> matchedTerms = new ArrayList<>();
                    for (String kw : keywords) {
                        if (corpus.contains(kw)) {
                            matchedTerms.add(kw);
                        }
                    }

                    double relRatio = keywords.isEmpty()
                            ? 0.65
                            : Math.min(1.0, (double) matchedTerms.size() / Math.max(1, Math.min(keywords.size(), 4)));

                    if (serviceCategory != null && !"ALL".equalsIgnoreCase(serviceCategory) && !serviceCategory.isBlank()) {
                        boolean catHit = srvs.stream().anyMatch(s -> s.getCategory().equalsIgnoreCase(serviceCategory));
                        if (catHit) relRatio = Math.min(1.0, relRatio + 0.25);
                    }
                    double relevance = round2(relRatio * 45.0);

                    Double smoothed = computeSmoothedRating(c.getAverageRating(), c.getReviewCount());
                    double ratings = smoothed != null ? round2((smoothed / 5.0) * 25.0) : 12.5;

                    int years = Math.max(0, 2026 - c.getYearEstablished());
                    double expRatio = Math.min(1.0, years * 0.08 + c.getCompletedDealsCount() * 0.04);
                    double experience = round2(expRatio * 15.0);

                    double availScore = "AVAILABLE".equalsIgnoreCase(c.getAvailability()) ? 6.0
                            : "LIMITED".equalsIgnoreCase(c.getAvailability()) ? 3.5 : 1.0;
                    double respScore = c.getAvgResponseHours() <= 4 ? 4.0 : c.getAvgResponseHours() <= 12 ? 3.0 : 1.5;
                    double availability = round2(availScore + respScore);

                    double budget = 3.5;
                    if (budgetMax != null && budgetMax.compareTo(BigDecimal.ZERO) > 0) {
                        double maxB = budgetMax.doubleValue();
                        double cMin = c.getMinProjectBudget().doubleValue();
                        double cMax = c.getMaxProjectBudget().doubleValue();
                        if (maxB >= cMin && maxB <= cMax) budget = 5.0;
                        else if (maxB >= cMin * 0.8 && maxB <= cMax * 1.2) budget = 3.0;
                        else budget = 1.0;
                    }

                    double total = Math.round(Math.min(100.0, relevance + ratings + experience + availability + budget) * 10.0) / 10.0;
                    String explanation = !matchedTerms.isEmpty()
                            ? "Matched keywords: " + String.join(", ", matchedTerms.subList(0, Math.min(5, matchedTerms.size())))
                            : c.isNewCompany()
                            ? "New Company — neutral rating prior applied"
                            : "General capability match";

                    return new RankedCompany(
                            c, srvs, total,
                            new ScoreBreakdown(relevance, ratings, experience, availability, budget),
                            smoothed, matchedTerms, explanation
                    );
                })
                .sorted(Comparator.comparingDouble(RankedCompany::totalScore).reversed())
                .toList();
    }

    private List<String> extractKeywords(String query) {
        if (query == null || query.isBlank()) return List.of();
        return Arrays.stream(query.toLowerCase().replaceAll("[^a-z0-9\\s-]", " ").split("\\s+"))
                .filter(w -> w.length() > 1 && !STOP_WORDS.contains(w))
                .distinct()
                .toList();
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
