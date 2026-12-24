package com.quotewise.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.config.IndianValidationUtils;
import com.quotewise.entity.*;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.recommendation.CompanyRankingService;
import com.quotewise.recommendation.RecommendationService;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.security.TenantAccessGuard;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyRepository companyRepo;
    private final CompanyServiceRepository serviceRepo;
    private final PortfolioProjectRepository portfolioRepo;
    private final ReviewRepository reviewRepo;
    private final PricingRuleRepository pricingRuleRepo;
    private final CompanyMemberRepository memberRepo;
    private final RecommendationService recommendationService;
    private final TenantAccessGuard guard;
    private final ObjectMapper objectMapper;

    public CompanyController(
            CompanyRepository companyRepo,
            CompanyServiceRepository serviceRepo,
            PortfolioProjectRepository portfolioRepo,
            ReviewRepository reviewRepo,
            PricingRuleRepository pricingRuleRepo,
            CompanyMemberRepository memberRepo,
            RecommendationService recommendationService,
            TenantAccessGuard guard,
            ObjectMapper objectMapper
    ) {
        this.companyRepo = companyRepo;
        this.serviceRepo = serviceRepo;
        this.portfolioRepo = portfolioRepo;
        this.reviewRepo = reviewRepo;
        this.pricingRuleRepo = pricingRuleRepo;
        this.memberRepo = memberRepo;
        this.recommendationService = recommendationService;
        this.guard = guard;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/search")
    public Map<String, Object> searchCompanies(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) BigDecimal budgetMax,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false) String technology,
            @RequestParam(required = false) String availability,
            @RequestParam(required = false) String verificationStatus,
            @RequestParam(required = false, defaultValue = "false") boolean onlyNew,
            @RequestParam(required = false, defaultValue = "false") boolean hideDemo,
            @RequestParam(required = false, defaultValue = "true") boolean supportsRemote,
            @RequestParam(required = false, defaultValue = "relevance") String sortBy,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "30") int size
    ) {
        List<CompanyEntity> published = hideDemo
                ? companyRepo.findByProfileStatusAndDemoFalse("PUBLISHED")
                : companyRepo.findByProfileStatus("PUBLISHED");

        Map<String, List<CompanyServiceEntity>> srvMap = new HashMap<>();
        for (CompanyEntity c : published) {
            srvMap.put(c.getId(), serviceRepo.findByCompanyId(c.getId()));
        }

        List<RecommendationService.RankedCompany> ranked = recommendationService.rankCompanies(
                published, srvMap, query, category, budgetMax
        );

        List<Map<String, Object>> filtered = ranked.stream()
                .filter(r -> !onlyNew || r.company().isNewCompany())
                .filter(r -> state == null || state.isBlank() || r.company().getState().equalsIgnoreCase(state))
                .filter(r -> city == null || city.isBlank() || r.company().getCity().toLowerCase().contains(city.toLowerCase()))
                .filter(r -> minRating == null || minRating <= 0 || (r.company().getAverageRating() != null && r.company().getAverageRating().doubleValue() >= minRating))
                .filter(r -> availability == null || "ALL".equalsIgnoreCase(availability) || r.company().getAvailability().equalsIgnoreCase(availability))
                .filter(r -> verificationStatus == null || "ALL".equalsIgnoreCase(verificationStatus) || r.company().getVerificationStatus().equalsIgnoreCase(verificationStatus))
                .filter(r -> technology == null || technology.isBlank() || (r.company().getTechnologiesJson() != null && r.company().getTechnologiesJson().toLowerCase().contains(technology.toLowerCase())))
                .filter(r -> supportsRemote || r.company().isSupportsRemote())
                .sorted((a, b) -> {
                    if ("rating".equalsIgnoreCase(sortBy)) {
                        double ra = a.company().getAverageRating() == null ? 0 : a.company().getAverageRating().doubleValue();
                        double rb = b.company().getAverageRating() == null ? 0 : b.company().getAverageRating().doubleValue();
                        return Double.compare(rb, ra);
                    }
                    if ("experience".equalsIgnoreCase(sortBy)) {
                        return Double.compare(b.breakdown().experience(), a.breakdown().experience());
                    }
                    if ("budget".equalsIgnoreCase(sortBy)) {
                        return Double.compare(b.breakdown().budget(), a.breakdown().budget());
                    }
                    return Double.compare(b.totalScore(), a.totalScore());
                })
                .map(r -> toPublicCompanyCard(r.company(), r.services(), r))
                .toList();

        int from = Math.min(page * size, filtered.size());
        int to = Math.min(from + size, filtered.size());
        return Map.of(
                "items", filtered.subList(from, to),
                "total", filtered.size(),
                "page", page,
                "size", size
        );
    }

    @GetMapping("/{id}")
    public Map<String, Object> getPublicProfile(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) {
        CompanyEntity company = companyRepo.findById(id)
                .orElseThrow(() -> new QuotationValidationException("Organization not found."));

        boolean isOwnStaff = principal != null && id.equals(principal.companyId());
        if (!"PUBLISHED".equalsIgnoreCase(company.getProfileStatus()) && !isOwnStaff) {
            throw new QuotationValidationException("This organization profile is not published.");
        }

        List<CompanyServiceEntity> services = serviceRepo.findByCompanyId(id);
        List<PortfolioProjectEntity> portfolio = portfolioRepo.findByCompanyId(id);
        List<ReviewEntity> reviews = reviewRepo.findByCompanyIdAndModerationStatusOrderByCreatedAtDesc(id, "VISIBLE");
        PricingRuleEntity rule = pricingRuleRepo.findByCompanyId(id).orElse(null);

        Map<String, Object> map = toPublicCompanyCard(company, services, null);
        map.put("portfolio", portfolio);
        map.put("reviews", reviews);
        // Never expose private rates unless explicitly configured public
        if (rule != null && rule.isShowPublicPricing()) {
            map.put("showPublicPricing", true);
            map.put("publicRateNote", "Published starting hourly rate: ₹" + rule.getDefaultHourlyRate() + "/hr");
        } else {
            map.put("showPublicPricing", false);
        }
        return map;
    }

    @GetMapping("/me")
    public Map<String, Object> getMyCompany(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        guard.assertCompanyTenantAccess(principal.companyId(), principal.companyId());
        String companyId = principal.companyId();
        CompanyEntity company = companyRepo.findById(companyId)
                .orElseThrow(() -> new QuotationValidationException("Company not found."));
        return Map.of(
                "company", toPublicCompanyCard(company, serviceRepo.findByCompanyId(companyId), null),
                "portfolio", portfolioRepo.findByCompanyId(companyId),
                "pricingRule", pricingRuleRepo.findByCompanyId(companyId).orElse(null),
                "members", memberRepo.findByCompanyId(companyId)
        );
    }

    @PutMapping("/me")
    @Transactional
    public Map<String, Object> updateMyCompany(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        guard.assertAdminRole(principal);
        CompanyEntity c = companyRepo.findById(principal.companyId())
                .orElseThrow(() -> new QuotationValidationException("Company not found."));

        if (body.containsKey("name")) c.setName(String.valueOf(body.get("name")).trim());
        if (body.containsKey("tagline")) c.setTagline(String.valueOf(body.get("tagline")).trim());
        if (body.containsKey("description")) c.setDescription(String.valueOf(body.get("description")).trim());
        if (body.containsKey("state")) c.setState(String.valueOf(body.get("state")).trim());
        if (body.containsKey("city")) c.setCity(String.valueOf(body.get("city")).trim());
        if (body.containsKey("pinCode")) {
            String pin = String.valueOf(body.get("pinCode"));
            IndianValidationUtils.validatePinCodeOptional(pin);
            c.setPinCode(pin);
        }
        if (body.containsKey("phoneNumber")) {
            String phone = String.valueOf(body.get("phoneNumber"));
            IndianValidationUtils.validatePhoneOptional(phone);
            c.setPhoneNumber(phone);
        }
        if (body.containsKey("gstin")) {
            String gstin = body.get("gstin") == null ? null : String.valueOf(body.get("gstin"));
            IndianValidationUtils.validateGstinOptional(gstin);
            c.setGstin(gstin == null || gstin.isBlank() ? null : gstin.toUpperCase());
        }
        if (body.containsKey("website")) c.setWebsite(String.valueOf(body.get("website")));
        if (body.containsKey("availability")) c.setAvailability(String.valueOf(body.get("availability")));
        if (body.containsKey("supportsRemote")) c.setSupportsRemote(Boolean.parseBoolean(String.valueOf(body.get("supportsRemote"))));
        if (body.containsKey("publicPricingSummary")) c.setPublicPricingSummary(String.valueOf(body.get("publicPricingSummary")));
        if (body.containsKey("technologies")) {
            c.setTechnologiesJson(objectMapper.writeValueAsString(body.get("technologies")));
        }
        c.setUpdatedAt(Instant.now());
        companyRepo.save(c);
        return toPublicCompanyCard(c, serviceRepo.findByCompanyId(c.getId()), null);
    }

    @PostMapping("/me/publish")
    @Transactional
    public Map<String, Object> publishOrUnpublish(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestParam(defaultValue = "true") boolean publish
    ) {
        guard.assertAdminRole(principal);
        CompanyEntity c = companyRepo.findById(principal.companyId())
                .orElseThrow(() -> new QuotationValidationException("Company not found."));
        if ("SUSPENDED".equalsIgnoreCase(c.getProfileStatus())) {
            throw new QuotationValidationException("Suspended organizations cannot self-publish.");
        }
        c.setProfileStatus(publish ? "PUBLISHED" : "DRAFT");
        if (publish && c.getPublishedAt() == null) {
            c.setPublishedAt(Instant.now());
        }
        c.setUpdatedAt(Instant.now());
        companyRepo.save(c);
        return toPublicCompanyCard(c, serviceRepo.findByCompanyId(c.getId()), null);
    }

    @PostMapping("/me/services")
    @Transactional
    public CompanyServiceEntity addService(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        guard.assertAdminRole(principal);
        CompanyServiceEntity s = new CompanyServiceEntity();
        s.setId("srv_" + UUID.randomUUID().toString().substring(0, 8));
        s.setCompanyId(principal.companyId());
        s.setName(String.valueOf(body.get("name")));
        s.setCategory(String.valueOf(body.get("category")));
        s.setDescription(String.valueOf(body.getOrDefault("description", "")));
        s.setTagsJson(objectMapper.writeValueAsString(body.getOrDefault("tags", List.of())));
        return serviceRepo.save(s);
    }

    @PostMapping("/me/portfolio")
    @Transactional
    public PortfolioProjectEntity addPortfolio(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        guard.assertAdminRole(principal);
        PortfolioProjectEntity p = new PortfolioProjectEntity();
        p.setId("port_" + UUID.randomUUID().toString().substring(0, 8));
        p.setCompanyId(principal.companyId());
        p.setName(String.valueOf(body.get("name")));
        p.setDescription(String.valueOf(body.getOrDefault("description", "")));
        p.setCategory(String.valueOf(body.getOrDefault("category", "Web Development")));
        p.setTechnologiesJson(objectMapper.writeValueAsString(body.getOrDefault("technologies", List.of())));
        p.setProjectYear(Integer.parseInt(String.valueOf(body.getOrDefault("year", 2025))));
        return portfolioRepo.save(p);
    }

    private Map<String, Object> toPublicCompanyCard(
            CompanyEntity c,
            List<CompanyServiceEntity> services,
            RecommendationService.RankedCompany ranked
    ) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("name", c.getName());
        m.put("tagline", c.getTagline());
        m.put("description", c.getDescription());
        m.put("logoText", c.getLogoText());
        m.put("logoColor", c.getLogoColor());
        m.put("bannerAccent", c.getBannerAccent());
        m.put("businessEmail", c.getBusinessEmail());
        m.put("phoneNumber", c.getPhoneNumber());
        m.put("website", c.getWebsite());
        m.put("state", c.getState());
        m.put("city", c.getCity());
        m.put("pinCode", c.getPinCode());
        m.put("location", c.getCity() + ", " + c.getState());
        m.put("businessType", c.getBusinessType());
        m.put("gstin", c.getGstin());
        m.put("supportsRemote", c.isSupportsRemote());
        m.put("yearEstablished", c.getYearEstablished());
        m.put("teamSize", c.getTeamSize());
        m.put("profileStatus", c.getProfileStatus());
        m.put("verificationStatus", c.getVerificationStatus());
        m.put("isNewCompany", c.isNewCompany());
        m.put("isDemo", c.isDemo());
        m.put("availability", c.getAvailability());
        m.put("avgResponseHours", c.getAvgResponseHours());
        m.put("minProjectBudget", c.getMinProjectBudget());
        m.put("maxProjectBudget", c.getMaxProjectBudget());
        m.put("averageRating", c.getAverageRating());
        m.put("reviewCount", c.getReviewCount());
        m.put("completedDealsCount", c.getCompletedDealsCount());
        m.put("publicPricingSummary", c.getPublicPricingSummary());
        m.put("publishedAt", c.getPublishedAt());
        m.put("createdAt", c.getCreatedAt());
        m.put("technologies", parseJsonList(c.getTechnologiesJson()));
        m.put("services", services.stream().map(s -> Map.of(
                "id", s.getId(),
                "companyId", s.getCompanyId(),
                "name", s.getName(),
                "category", s.getCategory(),
                "description", s.getDescription(),
                "tags", parseJsonList(s.getTagsJson())
        )).toList());

        if (ranked != null) {
            m.put("totalScore", ranked.totalScore());
            m.put("breakdown", ranked.breakdown());
            m.put("smoothedRating", ranked.smoothedRating());
            m.put("matchedTerms", ranked.matchedTerms());
            m.put("matchExplanation", ranked.matchExplanation());
        }
        return m;
    }

    private List<String> parseJsonList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }
}
