package com.quotewise.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "feature_dependencies")
public class FeatureDependencyEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "feature_id", nullable = false, length = 64)
    private String featureId;

    @Column(name = "depends_on_feature_name", nullable = false, length = 200)
    private String dependsOnFeatureName;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFeatureId() { return featureId; }
    public void setFeatureId(String featureId) { this.featureId = featureId; }
    public String getDependsOnFeatureName() { return dependsOnFeatureName; }
    public void setDependsOnFeatureName(String dependsOnFeatureName) { this.dependsOnFeatureName = dependsOnFeatureName; }
}
