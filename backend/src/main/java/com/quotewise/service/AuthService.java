package com.quotewise.service;

import com.quotewise.config.IndianValidationUtils;
import com.quotewise.dto.AuthDtos.*;
import com.quotewise.entity.*;
import com.quotewise.exception.QuotationValidationException;
import com.quotewise.repository.*;
import com.quotewise.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class AuthService {

    @Value("${quotewise.demo.seed-enabled:true}")
    private boolean demoEnabled;

    @Value("${quotewise.demo.environment:development}")
    private String environment;

    private final UserRepository userRepo;
    private final CustomerProfileRepository custProfRepo;
    private final CompanyRepository companyRepo;
    private final CompanyMemberRepository memberRepo;
    private final PricingRuleRepository pricingRuleRepo;
    private final PricingCatalogRepository catalogRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepo, CustomerProfileRepository custProfRepo,
            CompanyRepository companyRepo, CompanyMemberRepository memberRepo,
            PricingRuleRepository pricingRuleRepo, PricingCatalogRepository catalogRepo,
            PasswordEncoder passwordEncoder, JwtService jwtService
    ) {
        this.userRepo = userRepo;
        this.custProfRepo = custProfRepo;
        this.companyRepo = companyRepo;
        this.memberRepo = memberRepo;
        this.pricingRuleRepo = pricingRuleRepo;
        this.catalogRepo = catalogRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse registerCustomer(CustomerRegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new QuotationValidationException("An account with this email already exists.");
        }
        IndianValidationUtils.validatePhoneOptional(req.phoneNumber());
        IndianValidationUtils.validatePinCodeOptional(req.pinCode());

        UserEntity user = new UserEntity();
        user.setId("cust_" + UUID.randomUUID().toString().substring(0, 8));
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole("CUSTOMER"); // Always enforce non-privileged role
        user.setPhoneNumber(req.phoneNumber());
        user.setTitle(req.title() != null ? req.title().trim() : "Project Owner");
        user.setDemo(false);
        userRepo.save(user);

        CustomerProfileEntity prof = new CustomerProfileEntity();
        prof.setId("cprof_" + UUID.randomUUID().toString().substring(0, 8));
        prof.setUserId(user.getId());
        prof.setBusinessName(req.businessName());
        prof.setCity(req.city());
        prof.setState(req.state());
        prof.setPinCode(req.pinCode());
        prof.setPhoneNumber(req.phoneNumber());
        custProfRepo.save(prof);

        return issueAuthResponse(user);
    }

    @Transactional
    public AuthResponse registerCompany(CompanyRegisterRequest req) {
        String email = req.adminEmail().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new QuotationValidationException("An account with this administrator email already exists.");
        }
        IndianValidationUtils.validatePhoneOptional(req.phoneNumber());
        IndianValidationUtils.validatePinCodeOptional(req.pinCode());
        IndianValidationUtils.validateGstinOptional(req.gstin());

        String companyId = "comp_" + UUID.randomUUID().toString().substring(0, 8);
        String userId = "cadmin_" + UUID.randomUUID().toString().substring(0, 8);

        CompanyEntity company = new CompanyEntity();
        company.setId(companyId);
        company.setName(req.companyName().trim());
        company.setTagline(req.tagline() != null && !req.tagline().isBlank()
                ? req.tagline().trim()
                : "Indian software & service delivery partner");
        company.setDescription(req.description() != null && !req.description().isBlank()
                ? req.description().trim()
                : req.companyName().trim() + " registered on QuoteWise AI.");
        String initials = req.companyName().trim().replaceAll("[^A-Za-z0-9]", "");
        company.setLogoText(initials.length() >= 2 ? initials.substring(0, 2).toUpperCase() : "QW");
        company.setBusinessEmail(req.businessEmail().trim().toLowerCase());
        company.setPhoneNumber(req.phoneNumber());
        company.setWebsite(req.website());
        company.setState(req.state().trim());
        company.setCity(req.city().trim());
        company.setPinCode(req.pinCode());
        company.setBusinessAddress(req.businessAddress());
        company.setBusinessType(req.businessType());
        company.setGstin(req.gstin() != null && !req.gstin().isBlank() ? req.gstin().trim().toUpperCase() : null);
        company.setSupportsRemote(req.supportsRemote());
        company.setYearEstablished(req.yearEstablished() > 1950 ? req.yearEstablished() : 2025);
        company.setTeamSize(req.teamSize() != null && !req.teamSize().isBlank() ? req.teamSize() : "10-25");
        company.setProfileStatus("DRAFT");
        company.setVerificationStatus("UNVERIFIED"); // Never falsely mark verified from submitted fields
        company.setNewCompany(true);
        company.setDemo(false);
        company.setAverageRating(null); // Never fabricate ratings
        company.setReviewCount(0);
        company.setCompletedDealsCount(0);
        companyRepo.save(company);

        PricingRuleEntity rule = new PricingRuleEntity();
        rule.setId("pr_" + companyId);
        rule.setCompanyId(companyId);
        rule.setCurrency("INR");
        rule.setDefaultHourlyRate(new BigDecimal("1500.00"));
        rule.setTaxPercent(new BigDecimal("18.00"));
        pricingRuleRepo.save(rule);

        PricingCatalogEntity catalog = new PricingCatalogEntity();
        catalog.setId("cat_" + companyId);
        catalog.setCompanyId(companyId);
        catalogRepo.save(catalog);

        UserEntity admin = new UserEntity();
        admin.setId(userId);
        admin.setName(req.adminName().trim());
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(req.password()));
        admin.setRole("COMPANY_ADMIN");
        admin.setCompanyId(companyId);
        admin.setPhoneNumber(req.phoneNumber());
        admin.setTitle("Company Administrator");
        admin.setDemo(false);
        userRepo.save(admin);

        CompanyMemberEntity member = new CompanyMemberEntity();
        member.setId("cm_" + UUID.randomUUID().toString().substring(0, 8));
        member.setCompanyId(companyId);
        member.setUserId(userId);
        member.setRole("COMPANY_ADMIN");
        member.setTitle("Company Administrator");
        member.setJoinedAt(Instant.now());
        memberRepo.save(member);

        return issueAuthResponse(admin);
    }

    public AuthResponse login(LoginRequest req) {
        UserEntity user = userRepo.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new QuotationValidationException("Invalid email or password."));

        if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
            throw new QuotationValidationException("This account has been suspended.");
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new QuotationValidationException("Invalid email or password.");
        }
        return issueAuthResponse(user);
    }

    public AuthResponse loginDemo(String userId) {
        if (!demoEnabled || "production".equalsIgnoreCase(environment)) {
            throw new QuotationValidationException("Demo account switching is disabled in this environment.");
        }
        UserEntity user = userRepo.findById(userId)
                .filter(UserEntity::isDemo)
                .orElseThrow(() -> new QuotationValidationException("Demo user not found."));
        return issueAuthResponse(user);
    }

    public List<UserDto> listDemoAccounts() {
        if (!demoEnabled || "production".equalsIgnoreCase(environment)) {
            return List.of();
        }
        return userRepo.findAll().stream()
                .filter(UserEntity::isDemo)
                .map(AuthService::toDto)
                .toList();
    }

    public UserDto getUserDto(String userId) {
        return userRepo.findById(userId).map(AuthService::toDto)
                .orElseThrow(() -> new QuotationValidationException("User not found."));
    }

    private AuthResponse issueAuthResponse(UserEntity user) {
        String token = jwtService.generateToken(
                user.getId(), user.getEmail(), user.getRole(), user.getCompanyId(), user.getName()
        );
        return new AuthResponse(toDto(user), token);
    }

    public static UserDto toDto(UserEntity u) {
        return new UserDto(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole(),
                u.getCompanyId(),
                u.getPhoneNumber(),
                u.getTitle(),
                u.getStatus(),
                u.getPreferredLocale(),
                u.isDemo()
        );
    }
}
