package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "pricing_features")
public class PricingFeatureEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "version_id", nullable = false, length = 64)
    private String versionId;

    @Column(name = "feature_code", nullable = false, length = 60)
    private String featureCode;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 120)
    private String category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "keywords_json", columnDefinition = "TEXT")
    private String keywordsJson;

    @Column(name = "aliases_json", columnDefinition = "TEXT")
    private String aliasesJson;

    @Column(name = "pricing_method", nullable = false, length = 30)
    private String pricingMethod; // FIXED, HOURLY, FEATURE_BASED

    @Column(name = "fixed_price", precision = 14, scale = 2)
    private BigDecimal fixedPrice;

    @Column(name = "base_hours", precision = 10, scale = 2)
    private BigDecimal baseHours;

    @Column(name = "hourly_rate", precision = 12, scale = 2)
    private BigDecimal hourlyRate;

    @Column(name = "complexity_multiplier", precision = 6, scale = 3)
    private BigDecimal complexityMultiplier;

    @Column(name = "risk_multiplier", precision = 6, scale = 3)
    private BigDecimal riskMultiplier;

    @Column(name = "is_optional", nullable = false)
    private boolean optional = false;

    @Column(nullable = false)
    private boolean required = true;

    @Column(nullable = false)
    private boolean active = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getVersionId() { return versionId; }
    public void setVersionId(String versionId) { this.versionId = versionId; }
    public String getFeatureCode() { return featureCode; }
    public void setFeatureCode(String featureCode) { this.featureCode = featureCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getKeywordsJson() { return keywordsJson; }
    public void setKeywordsJson(String keywordsJson) { this.keywordsJson = keywordsJson; }
    public String getAliasesJson() { return aliasesJson; }
    public void setAliasesJson(String aliasesJson) { this.aliasesJson = aliasesJson; }
    public String getPricingMethod() { return pricingMethod; }
    public void setPricingMethod(String pricingMethod) { this.pricingMethod = pricingMethod; }
    public BigDecimal getFixedPrice() { return fixedPrice; }
    public void setFixedPrice(BigDecimal fixedPrice) { this.fixedPrice = fixedPrice; }
    public BigDecimal getBaseHours() { return baseHours; }
    public void setBaseHours(BigDecimal baseHours) { this.baseHours = baseHours; }
    public BigDecimal getHourlyRate() { return hourlyRate; }
    public void setHourlyRate(BigDecimal hourlyRate) { this.hourlyRate = hourlyRate; }
    public BigDecimal getComplexityMultiplier() { return complexityMultiplier; }
    public void setComplexityMultiplier(BigDecimal complexityMultiplier) { this.complexityMultiplier = complexityMultiplier; }
    public BigDecimal getRiskMultiplier() { return riskMultiplier; }
    public void setRiskMultiplier(BigDecimal riskMultiplier) { this.riskMultiplier = riskMultiplier; }
    public boolean isOptional() { return optional; }
    public void setOptional(boolean optional) { this.optional = optional; }
    public boolean isRequired() { return required; }
    public void setRequired(boolean required) { this.required = required; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
