package com.quotewise.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quotewise.entity.*;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.repository.*;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.security.TenantAccessGuard;
import com.quotewise.service.DatasetUploadService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final PricingRuleRepository ruleRepo;
    private final PricingCatalogRepository catalogRepo;
    private final PricingCatalogVersionRepository versionRepo;
    private final PricingFeatureRepository featureRepo;
    private final FeatureDependencyRepository depRepo;
    private final DatasetUploadRepository uploadRepo;
    private final DatasetUploadService datasetUploadService;
    private final TenantAccessGuard guard;
    private final ObjectMapper objectMapper;

    public CatalogController(
            PricingRuleRepository ruleRepo,
            PricingCatalogRepository catalogRepo,
            PricingCatalogVersionRepository versionRepo,
            PricingFeatureRepository featureRepo,
            FeatureDependencyRepository depRepo,
            DatasetUploadRepository uploadRepo,
            DatasetUploadService datasetUploadService,
            TenantAccessGuard guard,
            ObjectMapper objectMapper
    ) {
        this.ruleRepo = ruleRepo;
        this.catalogRepo = catalogRepo;
        this.versionRepo = versionRepo;
        this.featureRepo = featureRepo;
        this.depRepo = depRepo;
        this.uploadRepo = uploadRepo;
        this.datasetUploadService = datasetUploadService;
        this.guard = guard;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/catalogs/me")
    public Map<String, Object> getMyCatalog(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        guard.assertCompanyTenantAccess(principal.companyId(), principal.companyId());
        String companyId = principal.companyId();
        PricingRuleEntity rule = ruleRepo.findByCompanyId(companyId)
                .orElseThrow(() -> new QuotationValidationException("Pricing rules not found."));
        PricingCatalogEntity catalog = catalogRepo.findByCompanyId(companyId)
                .orElseThrow(() -> new QuotationValidationException("Catalog not found."));
        List<PricingCatalogVersionEntity> versions = versionRepo.findByCatalogIdOrderByVersionNumberDesc(catalog.getId());

        List<Map<String, Object>> versionDtos = versions.stream().map(v -> {
            List<PricingFeatureEntity> feats = featureRepo.findByVersionId(v.getId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", v.getId());
            m.put("versionNumber", v.getVersionNumber());
            m.put("status", v.getStatus());
            m.put("sourceFileName", v.getSourceFileName());
            m.put("importSummary", v.getImportSummary());
            m.put("createdBy", v.getCreatedBy());
            m.put("createdAt", v.getCreatedAt());
            m.put("features", feats);
            return m;
        }).toList();

        return Map.of(
                "pricingRule", rule,
                "catalog", catalog,
                "versions", versionDtos,
                "uploads", uploadRepo.findByCompanyIdOrderByCreatedAtDesc(companyId)
        );
    }

    @PutMapping("/catalogs/me/rules")
    @Transactional
    public PricingRuleEntity updateMyRules(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        guard.assertAdminRole(principal);
        PricingRuleEntity r = ruleRepo.findByCompanyId(principal.companyId())
                .orElseThrow(() -> new QuotationValidationException("Pricing rules not found."));

        if (body.containsKey("defaultHourlyRate")) {
            BigDecimal rate = new BigDecimal(String.valueOf(body.get("defaultHourlyRate")));
            if (rate.compareTo(BigDecimal.ZERO) <= 0) throw new QuotationValidationException("Hourly rate must be positive.");
            r.setDefaultHourlyRate(rate);
        }
        if (body.containsKey("smallMultiplier")) r.setSmallMultiplier(new BigDecimal(String.valueOf(body.get("smallMultiplier"))));
        if (body.containsKey("mediumMultiplier")) r.setMediumMultiplier(new BigDecimal(String.valueOf(body.get("mediumMultiplier"))));
        if (body.containsKey("largeMultiplier")) r.setLargeMultiplier(new BigDecimal(String.valueOf(body.get("largeMultiplier"))));
        if (body.containsKey("lowRiskMultiplier")) r.setLowRiskMultiplier(new BigDecimal(String.valueOf(body.get("lowRiskMultiplier"))));
        if (body.containsKey("mediumRiskMultiplier")) r.setMediumRiskMultiplier(new BigDecimal(String.valueOf(body.get("mediumRiskMultiplier"))));
        if (body.containsKey("highRiskMultiplier")) r.setHighRiskMultiplier(new BigDecimal(String.valueOf(body.get("highRiskMultiplier"))));
        if (body.containsKey("maxDiscountPercent")) {
            BigDecimal disc = new BigDecimal(String.valueOf(body.get("maxDiscountPercent")));
            if (disc.compareTo(BigDecimal.ZERO) < 0 || disc.compareTo(new BigDecimal("60")) > 0) {
                throw new QuotationValidationException("Max discount must be between 0% and 60%.");
            }
            r.setMaxDiscountPercent(disc);
        }
        if (body.containsKey("taxPercent")) {
            BigDecimal tax = new BigDecimal(String.valueOf(body.get("taxPercent")));
            if (tax.compareTo(BigDecimal.ZERO) < 0 || tax.compareTo(new BigDecimal("40")) > 0) {
                throw new QuotationValidationException("Tax percentage must be between 0% and 40%.");
            }
            r.setTaxPercent(tax);
        }
        if (body.containsKey("taxInclusive")) r.setTaxInclusive(Boolean.parseBoolean(String.valueOf(body.get("taxInclusive"))));
        if (body.containsKey("gstRegistrationInfo")) r.setGstRegistrationInfo(String.valueOf(body.get("gstRegistrationInfo")));
        if (body.containsKey("pricingPolicyNotes")) r.setPricingPolicyNotes(String.valueOf(body.get("pricingPolicyNotes")));
        if (body.containsKey("showPublicPricing")) r.setShowPublicPricing(Boolean.parseBoolean(String.valueOf(body.get("showPublicPricing"))));
        r.setUpdatedAt(Instant.now());
        return ruleRepo.save(r);
    }

    @PostMapping("/datasets/upload")
    @Transactional
    public DatasetUploadService.ParseResult uploadPreview(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestParam("file") MultipartFile file
    ) throws Exception {
        guard.assertCompanyTenantAccess(principal.companyId(), principal.companyId());
        DatasetUploadService.ParseResult res = datasetUploadService.parseAndValidate(file);

        DatasetUploadEntity du = new DatasetUploadEntity();
        du.setId("du_" + UUID.randomUUID().toString().substring(0, 8));
        du.setCompanyId(principal.companyId());
        du.setFileName(file.getOriginalFilename() == null ? "upload.csv" : file.getOriginalFilename());
        du.setFileType(du.getFileName().toLowerCase().endsWith(".xlsx") ? "XLSX" : "CSV");
        du.setTotalRows(res.totalRows());
        du.setValidRows(res.validFeatures().size());
        du.setErrorCount(res.errors().size());
        du.setErrorsJson(objectMapper.writeValueAsString(res.errors()));
        du.setStatus(res.errors().isEmpty() ? "VALIDATED" : "FAILED");
        du.setUploadedBy(principal.name());
        uploadRepo.save(du);

        return res;
    }

    @PostMapping("/catalogs/me/activate")
    @Transactional
    public Map<String, Object> activateNewVersion(
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        guard.assertAdminRole(principal);
        String companyId = principal.companyId();
        PricingCatalogEntity catalog = catalogRepo.findByCompanyId(companyId)
                .orElseThrow(() -> new QuotationValidationException("Catalog not found."));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> featuresInput = (List<Map<String, Object>>) body.get("features");
        if (featuresInput == null || featuresInput.isEmpty()) {
            throw new QuotationValidationException("Cannot activate an empty pricing catalog.");
        }

        List<PricingCatalogVersionEntity> existing = versionRepo.findByCatalogIdOrderByVersionNumberDesc(catalog.getId());
        for (PricingCatalogVersionEntity prev : existing) {
            if ("ACTIVE".equals(prev.getStatus())) {
                prev.setStatus("ARCHIVED");
                versionRepo.save(prev);
            }
        }
        int nextVersionNum = existing.isEmpty() ? 1 : existing.get(0).getVersionNumber() + 1;

        PricingCatalogVersionEntity newVer = new PricingCatalogVersionEntity();
        newVer.setId("ver_" + companyId + "_" + nextVersionNum + "_" + UUID.randomUUID().toString().substring(0, 4));
        newVer.setCatalogId(catalog.getId());
        newVer.setVersionNumber(nextVersionNum);
        newVer.setStatus("ACTIVE");
        newVer.setSourceFileName(String.valueOf(body.getOrDefault("sourceFileName", "catalog_v" + nextVersionNum + ".csv")));
        newVer.setImportSummary(String.valueOf(body.getOrDefault("importSummary", featuresInput.size() + " features activated")));
        newVer.setCreatedBy(principal.name());
        newVer.setActivatedAt(Instant.now());
        versionRepo.save(newVer);

        for (Map<String, Object> fMap : featuresInput) {
            PricingFeatureEntity pf = new PricingFeatureEntity();
            pf.setId("pf_" + UUID.randomUUID().toString().substring(0, 8));
            pf.setVersionId(newVer.getId());
            pf.setFeatureCode(String.valueOf(fMap.getOrDefault("featureCode", "FEAT")));
            pf.setName(String.valueOf(fMap.get("name")));
            pf.setCategory(String.valueOf(fMap.getOrDefault("category", "General")));
            pf.setDescription(String.valueOf(fMap.getOrDefault("description", "")));
            pf.setKeywordsJson(objectMapper.writeValueAsString(fMap.getOrDefault("keywords", List.of())));
            pf.setAliasesJson(objectMapper.writeValueAsString(fMap.getOrDefault("aliases", List.of())));
            String method = String.valueOf(fMap.getOrDefault("pricingMethod", "FEATURE_BASED"));
            pf.setPricingMethod(method);
            if (fMap.get("fixedPrice") != null && !String.valueOf(fMap.get("fixedPrice")).isBlank()) {
                BigDecimal fp = new BigDecimal(String.valueOf(fMap.get("fixedPrice")));
                if (fp.compareTo(BigDecimal.ZERO) < 0) throw new QuotationValidationException("Fixed price cannot be negative.");
                pf.setFixedPrice(fp);
            }
            if (fMap.get("baseHours") != null && !String.valueOf(fMap.get("baseHours")).isBlank()) {
                BigDecimal bh = new BigDecimal(String.valueOf(fMap.get("baseHours")));
                if (bh.compareTo(BigDecimal.ZERO) < 0) throw new QuotationValidationException("Base hours cannot be negative.");
                pf.setBaseHours(bh);
            }
            if (fMap.get("hourlyRate") != null && !String.valueOf(fMap.get("hourlyRate")).isBlank()) {
                BigDecimal hr = new BigDecimal(String.valueOf(fMap.get("hourlyRate")));
                if (hr.compareTo(BigDecimal.ZERO) < 0) throw new QuotationValidationException("Hourly rate cannot be negative.");
                pf.setHourlyRate(hr);
            }
            pf.setOptional(Boolean.parseBoolean(String.valueOf(fMap.getOrDefault("optional", false))));
            pf.setRequired(Boolean.parseBoolean(String.valueOf(fMap.getOrDefault("required", true))));
            pf.setActive(Boolean.parseBoolean(String.valueOf(fMap.getOrDefault("active", true))));
            featureRepo.save(pf);

            @SuppressWarnings("unchecked")
            List<String> deps = (List<String>) fMap.getOrDefault("dependencies", List.of());
            for (String dep : deps) {
                FeatureDependencyEntity fd = new FeatureDependencyEntity();
                fd.setId("fd_" + UUID.randomUUID().toString().substring(0, 8));
                fd.setFeatureId(pf.getId());
                fd.setDependsOnFeatureName(dep);
                depRepo.save(fd);
            }
        }

        catalog.setActiveVersionId(newVer.getId());
        catalog.setUpdatedAt(Instant.now());
        catalogRepo.save(catalog);

        return Map.of("versionNumber", nextVersionNum, "versionId", newVer.getId(), "featureCount", featuresInput.size());
    }
}
