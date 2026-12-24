package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "pricing_rules")
public class PricingRuleEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "company_id", nullable = false, unique = true, length = 64)
    private String companyId;

    @Column(nullable = false, length = 10)
    private String currency = "INR";

    @Column(name = "default_hourly_rate", nullable = false, precision = 12, scale = 2)
    private BigDecimal defaultHourlyRate = new BigDecimal("1500.00");

    @Column(name = "small_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal smallMultiplier = new BigDecimal("0.750");

    @Column(name = "medium_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal mediumMultiplier = new BigDecimal("1.000");

    @Column(name = "large_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal largeMultiplier = new BigDecimal("1.500");

    @Column(name = "low_risk_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal lowRiskMultiplier = new BigDecimal("1.000");

    @Column(name = "medium_risk_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal mediumRiskMultiplier = new BigDecimal("1.150");

    @Column(name = "high_risk_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal highRiskMultiplier = new BigDecimal("1.300");

    @Column(name = "max_discount_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal maxDiscountPercent = new BigDecimal("12.00");

    @Column(name = "tax_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal taxPercent = new BigDecimal("18.00");

    @Column(name = "tax_inclusive", nullable = false)
    private boolean taxInclusive = false;

    @Column(name = "gst_registration_info", length = 100)
    private String gstRegistrationInfo;

    @Column(name = "pricing_policy_notes", columnDefinition = "TEXT")
    private String pricingPolicyNotes;

    @Column(name = "show_public_pricing", nullable = false)
    private boolean showPublicPricing = false;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public BigDecimal getDefaultHourlyRate() { return defaultHourlyRate; }
    public void setDefaultHourlyRate(BigDecimal defaultHourlyRate) { this.defaultHourlyRate = defaultHourlyRate; }
    public BigDecimal getSmallMultiplier() { return smallMultiplier; }
    public void setSmallMultiplier(BigDecimal smallMultiplier) { this.smallMultiplier = smallMultiplier; }
    public BigDecimal getMediumMultiplier() { return mediumMultiplier; }
    public void setMediumMultiplier(BigDecimal mediumMultiplier) { this.mediumMultiplier = mediumMultiplier; }
    public BigDecimal getLargeMultiplier() { return largeMultiplier; }
    public void setLargeMultiplier(BigDecimal largeMultiplier) { this.largeMultiplier = largeMultiplier; }
    public BigDecimal getLowRiskMultiplier() { return lowRiskMultiplier; }
    public void setLowRiskMultiplier(BigDecimal lowRiskMultiplier) { this.lowRiskMultiplier = lowRiskMultiplier; }
    public BigDecimal getMediumRiskMultiplier() { return mediumRiskMultiplier; }
    public void setMediumRiskMultiplier(BigDecimal mediumRiskMultiplier) { this.mediumRiskMultiplier = mediumRiskMultiplier; }
    public BigDecimal getHighRiskMultiplier() { return highRiskMultiplier; }
    public void setHighRiskMultiplier(BigDecimal highRiskMultiplier) { this.highRiskMultiplier = highRiskMultiplier; }
    public BigDecimal getMaxDiscountPercent() { return maxDiscountPercent; }
    public void setMaxDiscountPercent(BigDecimal maxDiscountPercent) { this.maxDiscountPercent = maxDiscountPercent; }
    public BigDecimal getTaxPercent() { return taxPercent; }
    public void setTaxPercent(BigDecimal taxPercent) { this.taxPercent = taxPercent; }
    public boolean isTaxInclusive() { return taxInclusive; }
    public void setTaxInclusive(boolean taxInclusive) { this.taxInclusive = taxInclusive; }
    public String getGstRegistrationInfo() { return gstRegistrationInfo; }
    public void setGstRegistrationInfo(String gstRegistrationInfo) { this.gstRegistrationInfo = gstRegistrationInfo; }
    public String getPricingPolicyNotes() { return pricingPolicyNotes; }
    public void setPricingPolicyNotes(String pricingPolicyNotes) { this.pricingPolicyNotes = pricingPolicyNotes; }
    public boolean isShowPublicPricing() { return showPublicPricing; }
    public void setShowPublicPricing(boolean showPublicPricing) { this.showPublicPricing = showPublicPricing; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
