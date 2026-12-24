package com.quotewise.estimation;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.entity.FeatureMatchEntity;
import com.quotewise.entity.PricingFeatureEntity;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class FeatureMatchingService {

    private final ObjectMapper objectMapper;

    public FeatureMatchingService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public FeatureMatchEntity match(String requirementId, String featureName, String description, List<PricingFeatureEntity> catalogFeatures) {
        List<PricingFeatureEntity> active = catalogFeatures.stream().filter(PricingFeatureEntity::isActive).toList();
        String reqLower = featureName == null ? "" : featureName.trim().toLowerCase();

        FeatureMatchEntity match = new FeatureMatchEntity();
        match.setId("fm_" + UUID.randomUUID().toString().substring(0, 8));
        match.setRequirementId(requirementId);

        // 1. Exact
        for (PricingFeatureEntity f : active) {
            if (f.getName().trim().equalsIgnoreCase(reqLower)) {
                match.setCatalogFeatureId(f.getId());
                match.setCatalogFeatureName(f.getName());
                match.setConfidence(new BigDecimal("1.00"));
                match.setMatchMethod("EXACT");
                match.setNeedsAdminAttention(false);
                return match;
            }
        }

        // 2. Alias
        for (PricingFeatureEntity f : active) {
            for (String alias : parseList(f.getAliasesJson())) {
                String a = alias.toLowerCase();
                if (a.equals(reqLower) || reqLower.contains(a) || a.contains(reqLower)) {
                    match.setCatalogFeatureId(f.getId());
                    match.setCatalogFeatureName(f.getName());
                    match.setConfidence(new BigDecimal("0.90"));
                    match.setMatchMethod("ALIAS");
                    match.setNeedsAdminAttention(false);
                    return match;
                }
            }
        }

        // 3. Keyword & Jaccard token similarity
        Set<String> reqTokens = tokenize(featureName + " " + (description == null ? "" : description));
        PricingFeatureEntity best = null;
        double bestScore = 0.0;
        String bestMethod = "UNMATCHED";

        for (PricingFeatureEntity f : active) {
            List<String> keywords = parseList(f.getKeywordsJson());
            int kwHits = 0;
            for (String kw : keywords) {
                if (kw.length() > 2 && (reqLower.contains(kw.toLowerCase()) || (description != null && description.toLowerCase().contains(kw.toLowerCase())))) {
                    kwHits++;
                }
            }
            Set<String> catTokens = tokenize(f.getName() + " " + f.getDescription() + " " + String.join(" ", keywords));
            double sim = jaccard(reqTokens, catTokens);
            double combined = Math.min(0.95, sim * 0.75 + Math.min(kwHits, 3) * 0.15);
            if (combined > bestScore) {
                bestScore = combined;
                best = f;
                bestMethod = kwHits > 0 ? "KEYWORD" : "TOKEN_SIMILARITY";
            }
        }

        if (best != null && bestScore >= 0.30) {
            match.setCatalogFeatureId(best.getId());
            match.setCatalogFeatureName(best.getName());
            match.setConfidence(BigDecimal.valueOf(bestScore).setScale(2, RoundingMode.HALF_UP));
            match.setMatchMethod(bestMethod);
            match.setNeedsAdminAttention(bestScore < 0.55);
            return match;
        }

        match.setConfidence(BigDecimal.ZERO);
        match.setMatchMethod("UNMATCHED");
        match.setNeedsAdminAttention(true);
        return match;
    }

    private Set<String> tokenize(String text) {
        Set<String> set = new HashSet<>();
        if (text == null) return set;
        for (String tok : text.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").split("\\s+")) {
            if (tok.length() > 2) set.add(tok);
        }
        return set;
    }

    private double jaccard(Set<String> a, Set<String> b) {
        if (a.isEmpty() || b.isEmpty()) return 0.0;
        int inter = 0;
        for (String t : a) if (b.contains(t)) inter++;
        int union = a.size() + b.size() - inter;
        return union == 0 ? 0.0 : (double) inter / union;
    }

    private List<String> parseList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }
}
