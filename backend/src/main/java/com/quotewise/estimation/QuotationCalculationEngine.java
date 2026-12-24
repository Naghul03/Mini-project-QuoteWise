package com.quotewise.estimation;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.entity.*;
import com.quotewise.exception.QuotationValidationException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class QuotationCalculationEngine {

    private final ObjectMapper objectMapper;

    public QuotationCalculationEngine(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public static BigDecimal roundMoney(BigDecimal val) {
        return val.setScale(2, RoundingMode.HALF_UP);
    }

    public QuotationItemEntity calculateItem(
            String versionId,
            ProjectRequirementEntity req,
            PricingFeatureEntity feature,
            FeatureMatchEntity match,
            PricingRuleSnapshotEntity rule
    ) {
        QuotationItemEntity item = new QuotationItemEntity();
        item.setId("qi_" + UUID.randomUUID().toString().substring(0, 8));
        item.setVersionId(versionId);
        item.setRequirementId(req.getId());
        item.setQuantity(1);
        item.setComplexity(req.getComplexity());
        item.setRisk(req.getRisk());
        item.setOptionalItem(req.isOptionalFeature());
        item.setIncluded(!req.isOptionalFeature());
        item.setDependenciesJson(req.getDependenciesJson());

        BigDecimal cMult = complexityMultiplier(rule, req.getComplexity());
        BigDecimal rMult = riskMultiplier(rule, req.getRisk());

        if (feature == null) {
            item.setFeatureName(req.getFeatureName());
            item.setPricingMethod("MANUAL");
            item.setUnknownFeature(true);

            if (match != null && match.getManualFixedPriceOverride() != null
                    && match.getManualFixedPriceOverride().compareTo(BigDecimal.ZERO) >= 0) {
                BigDecimal fixed = roundMoney(match.getManualFixedPriceOverride());
                item.setHourlyRate(rule.getDefaultHourlyRate());
                item.setUnitPrice(fixed);
                item.setLineTotal(fixed);
                item.setNotes("Manual fixed price by company admin");
                return item;
            }
            if (match != null && match.getManualHoursOverride() != null
                    && match.getManualHoursOverride().compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal hrs = roundMoney(match.getManualHoursOverride().multiply(cMult).multiply(rMult));
                BigDecimal unit = roundMoney(hrs.multiply(rule.getDefaultHourlyRate()));
                item.setBaseHours(match.getManualHoursOverride());
                item.setComplexityMultiplier(cMult);
                item.setRiskMultiplier(rMult);
                item.setEstimatedHours(hrs);
                item.setHourlyRate(rule.getDefaultHourlyRate());
                item.setUnitPrice(unit);
                item.setLineTotal(unit);
                item.setNotes("Manual effort estimate by company admin");
                return item;
            }
            // Unknown feature without manual override: never invent a price
            item.setHourlyRate(rule.getDefaultHourlyRate());
            item.setUnitPrice(BigDecimal.ZERO);
            item.setLineTotal(BigDecimal.ZERO);
            item.setNotes("Unpriced unknown feature — requires administrator manual estimation");
            return item;
        }

        item.setCatalogFeatureId(feature.getId());
        item.setFeatureName(feature.getName());
        item.setPricingMethod(feature.getPricingMethod());
        item.setOptionalItem(req.isOptionalFeature() || feature.isOptional());

        BigDecimal rate = feature.getHourlyRate() != null && feature.getHourlyRate().compareTo(BigDecimal.ZERO) > 0
                ? feature.getHourlyRate()
                : rule.getDefaultHourlyRate();
        if (rate.compareTo(BigDecimal.ZERO) < 0) {
            throw new QuotationValidationException("Hourly rate cannot be negative.");
        }
        item.setHourlyRate(rate);

        if ("FIXED".equals(feature.getPricingMethod())) {
            BigDecimal fixed = feature.getFixedPrice() == null ? BigDecimal.ZERO : roundMoney(feature.getFixedPrice());
            if (fixed.compareTo(BigDecimal.ZERO) < 0) {
                throw new QuotationValidationException("Fixed price cannot be negative for " + feature.getName());
            }
            item.setBaseHours(feature.getBaseHours() == null ? BigDecimal.ZERO : feature.getBaseHours());
            item.setEstimatedHours(item.getBaseHours());
            item.setUnitPrice(fixed);
            item.setLineTotal(fixed);
            return item;
        }

        BigDecimal baseHours = feature.getBaseHours() == null ? BigDecimal.ZERO : feature.getBaseHours();
        if (baseHours.compareTo(BigDecimal.ZERO) < 0) {
            throw new QuotationValidationException("Base hours cannot be negative.");
        }
        item.setBaseHours(baseHours);

        if ("HOURLY".equals(feature.getPricingMethod())) {
            BigDecimal unit = roundMoney(baseHours.multiply(rate));
            item.setEstimatedHours(roundMoney(baseHours));
            item.setUnitPrice(unit);
            item.setLineTotal(unit);
            return item;
        }

        // FEATURE_BASED = Base Hours * Complexity * Risk * Hourly Rate
        item.setComplexityMultiplier(cMult);
        item.setRiskMultiplier(rMult);
        BigDecimal estHours = roundMoney(baseHours.multiply(cMult).multiply(rMult));
        BigDecimal unit = roundMoney(estHours.multiply(rate));
        item.setEstimatedHours(estHours);
        item.setUnitPrice(unit);
        item.setLineTotal(unit);
        return item;
    }

    public void recalculateVersionTotals(
            QuotationVersionEntity version,
            List<QuotationItemEntity> items,
            PricingRuleSnapshotEntity rule,
            BigDecimal discountPercent
    ) {
        if (discountPercent.compareTo(BigDecimal.ZERO) < 0) {
            throw new QuotationValidationException("Discount percentage cannot be negative.");
        }
        if (discountPercent.compareTo(rule.getMaxDiscountPercent()) > 0) {
            throw new QuotationValidationException(
                    "Discount (" + discountPercent + "%) exceeds company limit of " + rule.getMaxDiscountPercent() + "%."
            );
        }

        BigDecimal totalHours = BigDecimal.ZERO;
        BigDecimal subtotal = BigDecimal.ZERO;

        for (QuotationItemEntity item : items) {
            if (item.getUnitPrice().compareTo(BigDecimal.ZERO) < 0 || item.getQuantity() < 1) {
                throw new QuotationValidationException("Invalid pricing input on item: " + item.getFeatureName());
            }
            BigDecimal qty = BigDecimal.valueOf(item.getQuantity());
            if ("FEATURE_BASED".equals(item.getPricingMethod()) && !item.isUnknownFeature()) {
                BigDecimal cMult = complexityMultiplier(rule, item.getComplexity());
                BigDecimal rMult = riskMultiplier(rule, item.getRisk());
                item.setComplexityMultiplier(cMult);
                item.setRiskMultiplier(rMult);
                BigDecimal estHours = roundMoney(item.getBaseHours().multiply(cMult).multiply(rMult).multiply(qty));
                BigDecimal unit = roundMoney(item.getBaseHours().multiply(cMult).multiply(rMult).multiply(item.getHourlyRate()));
                item.setEstimatedHours(estHours);
                item.setUnitPrice(unit);
                item.setLineTotal(roundMoney(unit.multiply(qty)));
            } else if ("HOURLY".equals(item.getPricingMethod()) && !item.isUnknownFeature()) {
                BigDecimal estHours = roundMoney(item.getBaseHours().multiply(qty));
                BigDecimal unit = roundMoney(item.getBaseHours().multiply(item.getHourlyRate()));
                item.setEstimatedHours(estHours);
                item.setUnitPrice(unit);
                item.setLineTotal(roundMoney(unit.multiply(qty)));
            } else {
                item.setLineTotal(roundMoney(item.getUnitPrice().multiply(qty)));
            }

            if (item.isIncluded()) {
                totalHours = totalHours.add(item.getEstimatedHours());
                subtotal = subtotal.add(item.getLineTotal());
            }
        }

        subtotal = roundMoney(subtotal);
        totalHours = roundMoney(totalHours);
        BigDecimal discountAmount = roundMoney(subtotal.multiply(discountPercent).divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP));
        BigDecimal afterDiscount = subtotal.subtract(discountAmount).max(BigDecimal.ZERO);

        BigDecimal taxPercent = rule.getTaxPercent();
        BigDecimal taxAmount;
        BigDecimal finalAmount;
        if (rule.isTaxInclusive() && taxPercent.compareTo(BigDecimal.ZERO) > 0) {
            // Tax is already embedded inside afterDiscount: tax = afterDiscount * rate / (100 + rate)
            BigDecimal divisor = new BigDecimal("100").add(taxPercent);
            taxAmount = roundMoney(afterDiscount.multiply(taxPercent).divide(divisor, 4, RoundingMode.HALF_UP));
            finalAmount = roundMoney(afterDiscount);
        } else {
            taxAmount = roundMoney(afterDiscount.multiply(taxPercent).divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP));
            finalAmount = roundMoney(afterDiscount.add(taxAmount));
        }

        version.setTotalHours(totalHours);
        version.setSubtotal(subtotal);
        version.setDiscountPercent(discountPercent);
        version.setDiscountAmount(discountAmount);
        version.setTaxPercent(taxPercent);
        version.setTaxAmount(taxAmount);
        version.setFinalAmount(finalAmount);
    }

    public List<String> validateDependencies(List<QuotationItemEntity> items) {
        Set<String> included = new HashSet<>();
        for (QuotationItemEntity i : items) {
            if (i.isIncluded() && i.getFeatureName() != null) {
                included.add(i.getFeatureName().toLowerCase());
            }
        }
        List<String> violations = new ArrayList<>();
        for (QuotationItemEntity i : items) {
            if (!i.isIncluded()) continue;
            for (String dep : parseList(i.getDependenciesJson())) {
                String depLower = dep.toLowerCase();
                boolean satisfied = included.stream().anyMatch(inc ->
                        inc.equals(depLower)
                                || (inc.length() >= 5 && (inc.contains(depLower) || depLower.contains(inc)))
                );
                if (!satisfied) {
                    violations.add("\"" + i.getFeatureName() + "\" depends on \"" + dep + "\", which is excluded.");
                }
            }
        }
        return violations;
    }

    private BigDecimal complexityMultiplier(PricingRuleSnapshotEntity rule, String level) {
        if ("SMALL".equalsIgnoreCase(level)) return rule.getSmallMultiplier();
        if ("LARGE".equalsIgnoreCase(level)) return rule.getLargeMultiplier();
        return rule.getMediumMultiplier();
    }

    private BigDecimal riskMultiplier(PricingRuleSnapshotEntity rule, String level) {
        if ("HIGH".equalsIgnoreCase(level)) return rule.getHighRiskMultiplier();
        if ("MEDIUM".equalsIgnoreCase(level)) return rule.getMediumRiskMultiplier();
        return rule.getLowRiskMultiplier();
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
