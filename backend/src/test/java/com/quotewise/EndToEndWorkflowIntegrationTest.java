package com.quotewise;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EndToEndWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullRealCompanyAndCustomerJourneyWithTenantIsolation() throws Exception {
        // 1. Register Company: Test Chennai Solutions
        String compRegBody = """
                {
                  "adminName": "Suresh Natarajan",
                  "adminEmail": "suresh@testchennai.in",
                  "password": "Password@123",
                  "companyName": "Test Chennai Solutions",
                  "tagline": "Custom Indian e-commerce engineering",
                  "description": "E-commerce development and Razorpay UPI integrations in Chennai.",
                  "businessEmail": "hello@testchennai.in",
                  "phoneNumber": "+91 98400 11223",
                  "state": "Tamil Nadu",
                  "city": "Chennai",
                  "pinCode": "600006",
                  "supportsRemote": true,
                  "yearEstablished": 2025,
                  "teamSize": "10-25"
                }
                """;

        MvcResult compRes = mockMvc.perform(post("/api/auth/register/company")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(compRegBody))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode compJson = objectMapper.readTree(compRes.getResponse().getContentAsString());
        String companyToken = compJson.get("token").asText();
        String companyId = compJson.get("user").get("companyId").asText();

        // Duplicate email registration must fail
        mockMvc.perform(post("/api/auth/register/company")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(compRegBody))
                .andExpect(status().isBadRequest());

        // Add e-commerce service & activate pricing catalog
        mockMvc.perform(post("/api/companies/me/services")
                        .header("Authorization", "Bearer " + companyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "E-Commerce Development",
                                  "category": "E-Commerce Development",
                                  "description": "Clothing storefronts and Razorpay UPI checkout",
                                  "tags": ["ecommerce", "clothing", "razorpay"]
                                }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/catalogs/me/activate")
                        .header("Authorization", "Bearer " + companyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "sourceFileName": "chennai_rates.csv",
                                  "features": [
                                    {
                                      "featureCode": "TC-01",
                                      "name": "User Authentication & Customer Accounts",
                                      "category": "Auth",
                                      "pricingMethod": "FEATURE_BASED",
                                      "baseHours": 16,
                                      "hourlyRate": 1500
                                    },
                                    {
                                      "featureCode": "TC-02",
                                      "name": "Product Catalog & Variant Filtering",
                                      "category": "Commerce",
                                      "pricingMethod": "FEATURE_BASED",
                                      "baseHours": 24,
                                      "hourlyRate": 1500
                                    }
                                  ]
                                }
                                """))
                .andExpect(status().isOk());

        // Draft company must NOT appear in public discovery before publishing
        MvcResult beforePub = mockMvc.perform(get("/api/companies/search")
                        .param("query", "e-commerce"))
                .andExpect(status().isOk())
                .andReturn();
        assertFalse(beforePub.getResponse().getContentAsString().contains("Test Chennai Solutions"));

        // Publish company profile
        mockMvc.perform(post("/api/companies/me/publish")
                        .header("Authorization", "Bearer " + companyToken)
                        .param("publish", "true"))
                .andExpect(status().isOk());

        // 2. Register a completely new Customer
        MvcResult custRes = mockMvc.perform(post("/api/auth/register/customer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Kavya Krishnan",
                                  "email": "kavya@silkloom.in",
                                  "password": "Password@123",
                                  "phoneNumber": "+91 98405 66778",
                                  "city": "Chennai",
                                  "state": "Tamil Nadu",
                                  "pinCode": "600018"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();

        String customerToken = objectMapper.readTree(custRes.getResponse().getContentAsString())
                .get("token").asText();

        // Customer searches & discovers Test Chennai Solutions
        MvcResult searchRes = mockMvc.perform(get("/api/companies/search")
                        .param("query", "e-commerce development"))
                .andExpect(status().isOk())
                .andReturn();
        assertTrue(searchRes.getResponse().getContentAsString().contains("Test Chennai Solutions"));

        // Customer creates project & sends inquiry
        MvcResult projRes = mockMvc.perform(post("/api/projects")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "SilkLoom Ethnic Storefront",
                                  "description": "Need an e-commerce website with login and product catalog filtering.",
                                  "serviceCategory": "E-Commerce Development",
                                  "budgetMin": 80000,
                                  "budgetMax": 200000,
                                  "expectedTimeline": "6 weeks"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String projectId = objectMapper.readTree(projRes.getResponse().getContentAsString()).get("id").asText();

        MvcResult convRes = mockMvc.perform(post("/api/inquiries")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":\"" + projectId + "\",\"companyIds\":[\"" + companyId + "\"]}"))
                .andExpect(status().isOk())
                .andReturn();
        String convId = objectMapper.readTree(convRes.getResponse().getContentAsString()).get(0).get("id").asText();

        // Customer confirms scope
        mockMvc.perform(post("/api/conversations/" + convId + "/confirm-scope")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk());

        // Company generates quotation from catalog
        MvcResult quoteRes = mockMvc.perform(post("/api/quotations/generate/" + convId)
                        .header("Authorization", "Bearer " + companyToken))
                .andExpect(status().isOk())
                .andReturn();
        String quotationId = objectMapper.readTree(quoteRes.getResponse().getContentAsString())
                .get("quotation").get("id").asText();

        // Unapproved quotation cannot be accepted by customer!
        mockMvc.perform(post("/api/quotations/" + quotationId + "/respond")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"ACCEPT\"}"))
                .andExpect(status().isBadRequest());

        // Cross-tenant company (demo_comp_chennai admin) cannot approve Test Chennai Solutions' quote
        MvcResult otherAdmin = mockMvc.perform(post("/api/auth/demo-login/demo_cadmin_1"))
                .andExpect(status().isOk())
                .andReturn();
        String otherCompanyToken = objectMapper.readTree(otherAdmin.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(post("/api/approvals/" + quotationId)
                        .header("Authorization", "Bearer " + otherCompanyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"APPROVED\",\"sendImmediately\":true}"))
                .andExpect(status().isForbidden());

        // Authorized Company Admin approves & sends quotation
        mockMvc.perform(post("/api/approvals/" + quotationId)
                        .header("Authorization", "Bearer " + companyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"APPROVED\",\"reason\":\"Approved\",\"sendImmediately\":true}"))
                .andExpect(status().isOk());

        // Customer accepts approved quotation -> creates deal
        MvcResult acceptRes = mockMvc.perform(post("/api/quotations/" + quotationId + "/respond")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"ACCEPT\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String dealId = objectMapper.readTree(acceptRes.getResponse().getContentAsString())
                .get("deal").get("id").asText();

        // Cannot submit review before deal completion
        mockMvc.perform(post("/api/reviews")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "dealId": "%s",
                                  "qualityOfWork": 5, "communication": 5, "pricingTransparency": 5,
                                  "timelyDelivery": 5, "customerSupport": 5,
                                  "comment": "Too early"
                                }
                                """.formatted(dealId)))
                .andExpect(status().isBadRequest());

        // Company requests completion -> Customer confirms completion -> Customer submits review
        mockMvc.perform(post("/api/deals/" + dealId + "/lifecycle")
                        .header("Authorization", "Bearer " + companyToken)
                        .param("nextStatus", "COMPLETION_REQUESTED"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/deals/" + dealId + "/lifecycle")
                        .header("Authorization", "Bearer " + customerToken)
                        .param("nextStatus", "COMPLETED"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/reviews")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "dealId": "%s",
                                  "qualityOfWork": 5, "communication": 5, "pricingTransparency": 5,
                                  "timelyDelivery": 5, "customerSupport": 5,
                                  "comment": "Superb GST transparency and delivery!"
                                }
                                """.formatted(dealId)))
                .andExpect(status().isOk());

        // Verify public company rating updated to 5.00
        MvcResult pubAfter = mockMvc.perform(get("/api/companies/" + companyId))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode pubJson = objectMapper.readTree(pubAfter.getResponse().getContentAsString());
        assertEquals(1, pubJson.get("reviewCount").asInt());
        assertEquals(5.0, pubJson.get("averageRating").asDouble(), 0.01);
    }
}
