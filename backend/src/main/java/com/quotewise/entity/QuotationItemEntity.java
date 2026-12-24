package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "quotation_items")
public class QuotationItemEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "version_id", nullable = false, length = 64)
    private String versionId;

    @Column(name = "requirement_id", length = 64)
    private String requirementId;

    @Column(name = "catalog_feature_id", length = 64)
    private String catalogFeatureId;

    @Column(name = "feature_name", nullable = false, length = 200)
    private String featureName;

    @Column(name = "pricing_method", nullable = false, length = 30)
    private String pricingMethod;

    @Column(nullable = false)
    private int quantity = 1;

    @Column(nullable = false, length = 20)
    private String complexity;

    @Column(nullable = false, length = 20)
    private String risk;

    @Column(name = "base_hours", nullable = false, precision = 10, scale = 2)
    private BigDecimal baseHours = BigDecimal.ZERO;

    @Column(name = "complexity_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal complexityMultiplier = BigDecimal.ONE;

    @Column(name = "risk_multiplier", nullable = false, precision = 6, scale = 3)
    private BigDecimal riskMultiplier = BigDecimal.ONE;

    @Column(name = "estimated_hours", nullable = false, precision = 10, scale = 2)
    private BigDecimal estimatedHours = BigDecimal.ZERO;

    @Column(name = "hourly_rate", nullable = false, precision = 12, scale = 2)
    private BigDecimal hourlyRate = BigDecimal.ZERO;

    @Column(name = "unit_price", nullable = false, precision = 14, scale = 2)
    private BigDecimal unitPrice = BigDecimal.ZERO;

    @Column(name = "line_total", nullable = false, precision = 14, scale = 2)
    private BigDecimal lineTotal = BigDecimal.ZERO;

    @Column(name = "optional_item", nullable = false)
    private boolean optionalItem = false;

    @Column(nullable = false)
    private boolean included = true;

    @Column(name = "dependencies_json", columnDefinition = "TEXT")
    private String dependenciesJson;

    @Column(name = "is_unknown_feature", nullable = false)
    private boolean unknownFeature = false;

    @Column(length = 400)
    private String notes;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getVersionId() { return versionId; }
    public void setVersionId(String versionId) { this.versionId = versionId; }
    public String getRequirementId() { return requirementId; }
    public void setRequirementId(String requirementId) { this.requirementId = requirementId; }
    public String getCatalogFeatureId() { return catalogFeatureId; }
    public void setCatalogFeatureId(String catalogFeatureId) { this.catalogFeatureId = catalogFeatureId; }
    public String getFeatureName() { return featureName; }
    public void setFeatureName(String featureName) { this.featureName = featureName; }
    public String getPricingMethod() { return pricingMethod; }
    public void setPricingMethod(String pricingMethod) { this.pricingMethod = pricingMethod; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public String getComplexity() { return complexity; }
    public void setComplexity(String complexity) { this.complexity = complexity; }
    public String getRisk() { return risk; }
    public void setRisk(String risk) { this.risk = risk; }
    public BigDecimal getBaseHours() { return baseHours; }
    public void setBaseHours(BigDecimal baseHours) { this.baseHours = baseHours; }
    public BigDecimal getComplexityMultiplier() { return complexityMultiplier; }
    public void setComplexityMultiplier(BigDecimal complexityMultiplier) { this.complexityMultiplier = complexityMultiplier; }
    public BigDecimal getRiskMultiplier() { return riskMultiplier; }
    public void setRiskMultiplier(BigDecimal riskMultiplier) { this.riskMultiplier = riskMultiplier; }
    public BigDecimal getEstimatedHours() { return estimatedHours; }
    public void setEstimatedHours(BigDecimal estimatedHours) { this.estimatedHours = estimatedHours; }
    public BigDecimal getHourlyRate() { return hourlyRate; }
    public void setHourlyRate(BigDecimal hourlyRate) { this.hourlyRate = hourlyRate; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public BigDecimal getLineTotal() { return lineTotal; }
    public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
    public boolean isOptionalItem() { return optionalItem; }
    public void setOptionalItem(boolean optionalItem) { this.optionalItem = optionalItem; }
    public boolean isIncluded() { return included; }
    public void setIncluded(boolean included) { this.included = included; }
    public String getDependenciesJson() { return dependenciesJson; }
    public void setDependenciesJson(String dependenciesJson) { this.dependenciesJson = dependenciesJson; }
    public boolean isUnknownFeature() { return unknownFeature; }
    public void setUnknownFeature(boolean unknownFeature) { this.unknownFeature = unknownFeature; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
