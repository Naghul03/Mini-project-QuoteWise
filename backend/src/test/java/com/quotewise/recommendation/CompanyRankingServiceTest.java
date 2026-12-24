package com.quotewise.recommendation;

import com.quotewise.entity.CompanyEntity;
import com.quotewise.entity.CompanyServiceEntity;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class CompanyRankingServiceTest {

    @Test
    void excludesDraftAndSuspendedAndHandlesNewCompanyWithoutZeroStars() {
        CompanyRankingService service = new CompanyRankingService();

        CompanyEntity publishedNew = new CompanyEntity();
        publishedNew.setId("comp_new");
        publishedNew.setName("Vaigai Spark Studio");
        publishedNew.setTagline("E-commerce storefronts");
        publishedNew.setDescription("Chennai clothing storefront builders");
        publishedNew.setCity("Chennai");
        publishedNew.setState("Tamil Nadu");
        publishedNew.setProfileStatus("PUBLISHED");
        publishedNew.setVerificationStatus("VERIFIED");
        publishedNew.setNewCompany(true);
        publishedNew.setAverageRating(null);
        publishedNew.setReviewCount(0);
        publishedNew.setYearEstablished(2025);

        CompanyEntity draftComp = new CompanyEntity();
        draftComp.setId("comp_draft");
        draftComp.setName("Hidden Draft Co");
        draftComp.setTagline("Draft");
        draftComp.setDescription("Draft");
        draftComp.setCity("Pune");
        draftComp.setState("Maharashtra");
        draftComp.setProfileStatus("DRAFT");

        CompanyServiceEntity srv = new CompanyServiceEntity();
        srv.setCompanyId("comp_new");
        srv.setName("E-Commerce Storefronts");
        srv.setCategory("E-Commerce Development");
        srv.setDescription("Clothing website and Razorpay checkout");
        srv.setTagsJson("[\"ecommerce\",\"clothing\"]");

        List<RecommendationService.RankedCompany> results = service.rankCompanies(
                List.of(publishedNew, draftComp),
                Map.of("comp_new", List.of(srv)),
                "I need an e-commerce website for my clothing business",
                "ALL",
                new BigDecimal("250000")
        );

        assertEquals(1, results.size());
        assertEquals("comp_new", results.get(0).company().getId());
        assertNull(results.get(0).smoothedRating());
        assertEquals(12.5, results.get(0).breakdown().ratings());
    }
}
