package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "feature_matches")
public class FeatureMatchEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "requirement_id", nullable = false, unique = true, length = 64)
    private String requirementId;

    @Column(name = "catalog_feature_id", length = 64)
    private String catalogFeatureId;

    @Column(name = "catalog_feature_name", length = 200)
    private String catalogFeatureName;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal confidence = BigDecimal.ZERO;

    @Column(name = "match_method", nullable = false, length = 40)
    private String matchMethod;

    @Column(name = "needs_admin_attention", nullable = false)
    private boolean needsAdminAttention = false;

    @Column(name = "manual_hours_override", precision = 10, scale = 2)
    private BigDecimal manualHoursOverride;

    @Column(name = "manual_fixed_price_override", precision = 14, scale = 2)
    private BigDecimal manualFixedPriceOverride;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getRequirementId() { return requirementId; }
    public void setRequirementId(String requirementId) { this.requirementId = requirementId; }
    public String getCatalogFeatureId() { return catalogFeatureId; }
    public void setCatalogFeatureId(String catalogFeatureId) { this.catalogFeatureId = catalogFeatureId; }
    public String getCatalogFeatureName() { return catalogFeatureName; }
    public void setCatalogFeatureName(String catalogFeatureName) { this.catalogFeatureName = catalogFeatureName; }
    public BigDecimal getConfidence() { return confidence; }
    public void setConfidence(BigDecimal confidence) { this.confidence = confidence; }
    public String getMatchMethod() { return matchMethod; }
    public void setMatchMethod(String matchMethod) { this.matchMethod = matchMethod; }
    public boolean isNeedsAdminAttention() { return needsAdminAttention; }
    public void setNeedsAdminAttention(boolean needsAdminAttention) { this.needsAdminAttention = needsAdminAttention; }
    public BigDecimal getManualHoursOverride() { return manualHoursOverride; }
    public void setManualHoursOverride(BigDecimal manualHoursOverride) { this.manualHoursOverride = manualHoursOverride; }
    public BigDecimal getManualFixedPriceOverride() { return manualFixedPriceOverride; }
    public void setManualFixedPriceOverride(BigDecimal manualFixedPriceOverride) { this.manualFixedPriceOverride = manualFixedPriceOverride; }
}
