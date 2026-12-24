package com.quotewise.estimation;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.entity.*;
import com.quotewise.exception.QuotationValidationException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class QuotationCalculationEngineTest {

    private final QuotationCalculationEngine engine = new QuotationCalculationEngine(new ObjectMapper());

    private PricingRuleSnapshotEntity sampleSnapshot(boolean taxInclusive) {
        PricingRuleSnapshotEntity rule = new PricingRuleSnapshotEntity();
        rule.setId("snap_1");
        rule.setCompanyId("comp_1");
        rule.setCurrency("INR");
        rule.setDefaultHourlyRate(new BigDecimal("1500.00"));
        rule.setSmallMultiplier(new BigDecimal("0.750"));
        rule.setMediumMultiplier(new BigDecimal("1.000"));
        rule.setLargeMultiplier(new BigDecimal("1.500"));
        rule.setLowRiskMultiplier(new BigDecimal("1.000"));
        rule.setMediumRiskMultiplier(new BigDecimal("1.150"));
        rule.setHighRiskMultiplier(new BigDecimal("1.300"));
        rule.setMaxDiscountPercent(new BigDecimal("12.00"));
        rule.setTaxPercent(new BigDecimal("18.00"));
        rule.setTaxInclusive(taxInclusive);
        return rule;
    }

    @Test
    void calculatesFeatureBasedEffortAndGstExclusiveTotalsWithBigDecimal() {
        PricingRuleSnapshotEntity rule = sampleSnapshot(false);
        ProjectRequirementEntity req = new ProjectRequirementEntity();
        req.setId("req_1");
        req.setFeatureName("Checkout Flow");
        req.setComplexity("LARGE");
        req.setRisk("HIGH");

        PricingFeatureEntity feat = new PricingFeatureEntity();
        feat.setId("f_1");
        feat.setName("Checkout Flow");
        feat.setPricingMethod("FEATURE_BASED");
        feat.setBaseHours(new BigDecimal("20.00"));
        feat.setHourlyRate(new BigDecimal("1000.00"));

        QuotationItemEntity item = engine.calculateItem("ver_1", req, feat, null, rule);
        // 20 * 1.5 * 1.3 = 39.00 hrs * ₹1000 = ₹39,000.00
        assertEquals(new BigDecimal("39.00"), item.getEstimatedHours());
        assertEquals(new BigDecimal("39000.00"), item.getLineTotal());

        QuotationVersionEntity ver = new QuotationVersionEntity();
        engine.recalculateVersionTotals(ver, List.of(item), rule, new BigDecimal("10.00"));
        // 39000 - 10% (3900) = 35100; + 18% GST (6318) = 41418.00
        assertEquals(new BigDecimal("3900.00"), ver.getDiscountAmount());
        assertEquals(new BigDecimal("6318.00"), ver.getTaxAmount());
        assertEquals(new BigDecimal("41418.00"), ver.getFinalAmount());
    }

    @Test
    void enforcesDiscountCapAndDoesNotInventPricesForUnknownFeatures() {
        PricingRuleSnapshotEntity rule = sampleSnapshot(false);
        ProjectRequirementEntity req = new ProjectRequirementEntity();
        req.setId("req_u");
        req.setFeatureName("Custom Quantum Scanner");
        req.setComplexity("MEDIUM");
        req.setRisk("LOW");

        QuotationItemEntity unknown = engine.calculateItem("ver_1", req, null, null, rule);
        assertTrue(unknown.isUnknownFeature());
        assertEquals(BigDecimal.ZERO, unknown.getLineTotal());

        QuotationVersionEntity ver = new QuotationVersionEntity();
        assertThrows(QuotationValidationException.class,
                () -> engine.recalculateVersionTotals(ver, List.of(unknown), rule, new BigDecimal("20.00")));
    }
}
