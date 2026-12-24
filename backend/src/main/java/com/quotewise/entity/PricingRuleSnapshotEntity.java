package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "pricing_rule_snapshots")
public class PricingRuleSnapshotEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(nullable = false, length = 10)
    private String currency = "INR";

    @Column(name = "default_hourly_rate", nullable = false, precision = 12, scale = 2)
    private BigDecimal defaultHourlyRate;

    @Column(name = "small_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal smallMultiplier;

    @Column(name = "medium_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal mediumMultiplier;

    @Column(name = "large_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal largeMultiplier;

    @Column(name = "low_risk_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal lowRiskMultiplier;

    @Column(name = "medium_risk_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal mediumRiskMultiplier;

    @Column(name = "high_risk_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal highRiskMultiplier;

    @Column(name = "max_discount_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal maxDiscountPercent;

    @Column(name = "tax_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal taxPercent;

    @Column(name = "tax_inclusive", nullable = false)
    private boolean taxInclusive = false;

    @Column(name = "gst_registration_info", length = 100)
    private String gstRegistrationInfo;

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
}
