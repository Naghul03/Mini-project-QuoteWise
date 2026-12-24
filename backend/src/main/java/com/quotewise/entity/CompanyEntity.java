package com.quotewise.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "companies")
public class CompanyEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 180)
    private String name;

    @Column(nullable = false, length = 255)
    private String tagline;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "logo_text", nullable = false, length = 10)
    private String logoText;

    @Column(name = "logo_color", nullable = false, length = 20)
    private String logoColor = "#FF6B00";

    @Column(name = "banner_accent", nullable = false, length = 20)
    private String bannerAccent = "#0A0A0A";

    @Column(name = "business_email", nullable = false, length = 190)
    private String businessEmail;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    @Column(length = 255)
    private String website;

    @Column(nullable = false, length = 100)
    private String state;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(name = "pin_code", length = 10)
    private String pinCode;

    @Column(name = "business_address", length = 300)
    private String businessAddress;

    @Column(name = "business_type", length = 80)
    private String businessType;

    @Column(length = 20)
    private String gstin;

    @Column(name = "supports_remote", nullable = false)
    private boolean supportsRemote = true;

    @Column(name = "year_established", nullable = false)
    private int yearEstablished = 2024;

    @Column(name = "team_size", nullable = false, length = 40)
    private String teamSize = "10-25";

    @Column(name = "profile_status", nullable = false, length = 30)
    private String profileStatus = "DRAFT"; // DRAFT, PUBLISHED, SUSPENDED

    @Column(name = "verification_status", nullable = false, length = 30)
    private String verificationStatus = "UNVERIFIED"; // UNVERIFIED, VERIFICATION_PENDING, VERIFIED, VERIFICATION_REJECTED

    @Column(name = "is_new_company", nullable = false)
    private boolean newCompany = true;

    @Column(name = "is_demo", nullable = false)
    private boolean demo = false;

    @Column(nullable = false, length = 30)
    private String availability = "AVAILABLE";

    @Column(name = "avg_response_hours", nullable = false)
    private int avgResponseHours = 4;

    @Column(name = "min_project_budget", nullable = false, precision = 14, scale = 2)
    private BigDecimal minProjectBudget = new BigDecimal("25000.00");

    @Column(name = "max_project_budget", nullable = false, precision = 14, scale = 2)
    private BigDecimal maxProjectBudget = new BigDecimal("1500000.00");

    @Column(name = "technologies_json", columnDefinition = "TEXT")
    private String technologiesJson;

    @Column(name = "average_rating", precision = 3, scale = 2)
    private BigDecimal averageRating; // NULL when no reviews yet

    @Column(name = "review_count", nullable = false)
    private int reviewCount = 0;

    @Column(name = "completed_deals_count", nullable = false)
    private int completedDealsCount = 0;

    @Column(name = "public_pricing_summary", length = 400)
    private String publicPricingSummary;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLogoText() { return logoText; }
    public void setLogoText(String logoText) { this.logoText = logoText; }
    public String getLogoColor() { return logoColor; }
    public void setLogoColor(String logoColor) { this.logoColor = logoColor; }
    public String getBannerAccent() { return bannerAccent; }
    public void setBannerAccent(String bannerAccent) { this.bannerAccent = bannerAccent; }
    public String getBusinessEmail() { return businessEmail; }
    public void setBusinessEmail(String businessEmail) { this.businessEmail = businessEmail; }
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getPinCode() { return pinCode; }
    public void setPinCode(String pinCode) { this.pinCode = pinCode; }
    public String getBusinessAddress() { return businessAddress; }
    public void setBusinessAddress(String businessAddress) { this.businessAddress = businessAddress; }
    public String getBusinessType() { return businessType; }
    public void setBusinessType(String businessType) { this.businessType = businessType; }
    public String getGstin() { return gstin; }
    public void setGstin(String gstin) { this.gstin = gstin; }
    public boolean isSupportsRemote() { return supportsRemote; }
    public void setSupportsRemote(boolean supportsRemote) { this.supportsRemote = supportsRemote; }
    public int getYearEstablished() { return yearEstablished; }
    public void setYearEstablished(int yearEstablished) { this.yearEstablished = yearEstablished; }
    public String getTeamSize() { return teamSize; }
    public void setTeamSize(String teamSize) { this.teamSize = teamSize; }
    public String getProfileStatus() { return profileStatus; }
    public void setProfileStatus(String profileStatus) { this.profileStatus = profileStatus; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public boolean isNewCompany() { return newCompany; }
    public void setNewCompany(boolean newCompany) { this.newCompany = newCompany; }
    public boolean isDemo() { return demo; }
    public void setDemo(boolean demo) { this.demo = demo; }
    public String getAvailability() { return availability; }
    public void setAvailability(String availability) { this.availability = availability; }
    public int getAvgResponseHours() { return avgResponseHours; }
    public void setAvgResponseHours(int avgResponseHours) { this.avgResponseHours = avgResponseHours; }
    public BigDecimal getMinProjectBudget() { return minProjectBudget; }
    public void setMinProjectBudget(BigDecimal minProjectBudget) { this.minProjectBudget = minProjectBudget; }
    public BigDecimal getMaxProjectBudget() { return maxProjectBudget; }
    public void setMaxProjectBudget(BigDecimal maxProjectBudget) { this.maxProjectBudget = maxProjectBudget; }
    public String getTechnologiesJson() { return technologiesJson; }
    public void setTechnologiesJson(String technologiesJson) { this.technologiesJson = technologiesJson; }
    public BigDecimal getAverageRating() { return averageRating; }
    public void setAverageRating(BigDecimal averageRating) { this.averageRating = averageRating; }
    public int getReviewCount() { return reviewCount; }
    public void setReviewCount(int reviewCount) { this.reviewCount = reviewCount; }
    public int getCompletedDealsCount() { return completedDealsCount; }
    public void setCompletedDealsCount(int completedDealsCount) { this.completedDealsCount = completedDealsCount; }
    public String getPublicPricingSummary() { return publicPricingSummary; }
    public void setPublicPricingSummary(String publicPricingSummary) { this.publicPricingSummary = publicPricingSummary; }
    public Instant getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Instant publishedAt) { this.publishedAt = publishedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
