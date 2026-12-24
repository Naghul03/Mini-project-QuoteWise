package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "customer_projects")
public class CustomerProjectEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "customer_id", nullable = false, length = 64)
    private String customerId;

    @Column(nullable = false, length = 220)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "service_category", nullable = false, length = 120)
    private String serviceCategory;

    @Column(name = "objectives_json", columnDefinition = "TEXT")
    private String objectivesJson;

    @Column(name = "target_users", length = 255)
    private String targetUsers;

    @Column(name = "budget_min", nullable = false, precision = 14, scale = 2)
    private BigDecimal budgetMin = BigDecimal.ZERO;

    @Column(name = "budget_max", nullable = false, precision = 14, scale = 2)
    private BigDecimal budgetMax = BigDecimal.ZERO;

    @Column(name = "expected_timeline", length = 120)
    private String expectedTimeline;

    @Column(name = "platform_type", length = 120)
    private String platformType;

    @Column(name = "integrations_json", columnDefinition = "TEXT")
    private String integrationsJson;

    @Column(name = "hosting_preference", length = 150)
    private String hostingPreference;

    @Column(name = "maintenance_needed", nullable = false)
    private boolean maintenanceNeeded = true;

    @Column(name = "security_requirements", length = 300)
    private String securityRequirements;

    @Column(name = "core_requirements_json", columnDefinition = "TEXT")
    private String coreRequirementsJson;

    @Column(name = "optional_requirements_json", columnDefinition = "TEXT")
    private String optionalRequirementsJson;

    @Column(nullable = false, length = 30)
    private String status = "OPEN";

    @Column(name = "is_demo", nullable = false)
    private boolean demo = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getServiceCategory() { return serviceCategory; }
    public void setServiceCategory(String serviceCategory) { this.serviceCategory = serviceCategory; }
    public String getObjectivesJson() { return objectivesJson; }
    public void setObjectivesJson(String objectivesJson) { this.objectivesJson = objectivesJson; }
    public String getTargetUsers() { return targetUsers; }
    public void setTargetUsers(String targetUsers) { this.targetUsers = targetUsers; }
    public BigDecimal getBudgetMin() { return budgetMin; }
    public void setBudgetMin(BigDecimal budgetMin) { this.budgetMin = budgetMin; }
    public BigDecimal getBudgetMax() { return budgetMax; }
    public void setBudgetMax(BigDecimal budgetMax) { this.budgetMax = budgetMax; }
    public String getExpectedTimeline() { return expectedTimeline; }
    public void setExpectedTimeline(String expectedTimeline) { this.expectedTimeline = expectedTimeline; }
    public String getPlatformType() { return platformType; }
    public void setPlatformType(String platformType) { this.platformType = platformType; }
    public String getIntegrationsJson() { return integrationsJson; }
    public void setIntegrationsJson(String integrationsJson) { this.integrationsJson = integrationsJson; }
    public String getHostingPreference() { return hostingPreference; }
    public void setHostingPreference(String hostingPreference) { this.hostingPreference = hostingPreference; }
    public boolean isMaintenanceNeeded() { return maintenanceNeeded; }
    public void setMaintenanceNeeded(boolean maintenanceNeeded) { this.maintenanceNeeded = maintenanceNeeded; }
    public String getSecurityRequirements() { return securityRequirements; }
    public void setSecurityRequirements(String securityRequirements) { this.securityRequirements = securityRequirements; }
    public String getCoreRequirementsJson() { return coreRequirementsJson; }
    public void setCoreRequirementsJson(String coreRequirementsJson) { this.coreRequirementsJson = coreRequirementsJson; }
    public String getOptionalRequirementsJson() { return optionalRequirementsJson; }
    public void setOptionalRequirementsJson(String optionalRequirementsJson) { this.optionalRequirementsJson = optionalRequirementsJson; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isDemo() { return demo; }
    public void setDemo(boolean demo) { this.demo = demo; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
