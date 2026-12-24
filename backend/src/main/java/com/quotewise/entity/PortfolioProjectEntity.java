package com.quotewise.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "portfolio_projects")
public class PortfolioProjectEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "company_id", nullable = false, length = 64)
    private String companyId;

    @Column(nullable = false, length = 180)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "technologies_json", columnDefinition = "TEXT")
    private String technologiesJson;

    @Column(nullable = false, length = 120)
    private String category;

    @Column(name = "portfolio_url", length = 255)
    private String portfolioUrl;

    @Column(name = "project_year", nullable = false)
    private int projectYear;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCompanyId() { return companyId; }
    public void setCompanyId(String companyId) { this.companyId = companyId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getTechnologiesJson() { return technologiesJson; }
    public void setTechnologiesJson(String technologiesJson) { this.technologiesJson = technologiesJson; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getPortfolioUrl() { return portfolioUrl; }
    public void setPortfolioUrl(String portfolioUrl) { this.portfolioUrl = portfolioUrl; }
    public int getProjectYear() { return projectYear; }
    public void setProjectYear(int projectYear) { this.projectYear = projectYear; }
}
