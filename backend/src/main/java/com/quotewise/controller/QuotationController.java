package com.quotewise.controller;

import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.service.QuotationWorkflowService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class QuotationController {

    private final QuotationWorkflowService workflowService;

    public QuotationController(QuotationWorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    @GetMapping("/quotations")
    public List<Map<String, Object>> list(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        return workflowService.listForActor(principal);
    }

    @GetMapping("/quotations/{id}")
    public Map<String, Object> getOne(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) {
        return workflowService.getForActor(id, principal);
    }

    @PostMapping("/quotations/generate/{conversationId}")
    public Map<String, Object> generateDraft(
            @PathVariable String conversationId,
            @AuthenticationPrincipal QuoteWisePrincipal principal
    ) throws Exception {
        return workflowService.generateDraftQuotation(conversationId, principal);
    }

    @PutMapping("/quotations/{id}/draft")
    public Map<String, Object> editDraft(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        return workflowService.editDraftQuotation(id, principal, body);
    }

    @PostMapping("/approvals/{quotationId}")
    public Map<String, Object> approveOrReject(
            @PathVariable String quotationId,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        String decision = String.valueOf(body.getOrDefault("decision", "APPROVED"));
        String reason = String.valueOf(body.getOrDefault("reason", ""));
        boolean sendImmediately = Boolean.parseBoolean(String.valueOf(body.getOrDefault("sendImmediately", true)));
        return workflowService.reviewApproval(quotationId, principal, decision, reason, sendImmediately);
    }

    @PostMapping("/quotations/{id}/respond")
    public Map<String, Object> customerRespond(
            @PathVariable String id,
            @AuthenticationPrincipal QuoteWisePrincipal principal,
            @RequestBody Map<String, Object> body
    ) throws Exception {
        String decision = String.valueOf(body.get("decision"));
        String note = body.get("note") == null ? null : String.valueOf(body.get("note"));
        return workflowService.customerRespond(id, principal, decision, note);
    }
}
