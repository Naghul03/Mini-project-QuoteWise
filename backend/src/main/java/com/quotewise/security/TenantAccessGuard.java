package com.quotewise.security;

import com.quotewise.exception.TenantAccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class TenantAccessGuard {

    public QuoteWisePrincipal currentPrincipal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof QuoteWisePrincipal principal)) {
            throw new TenantAccessDeniedException("Authentication required.");
        }
        return principal;
    }

    public void assertCompanyTenantAccess(String actorCompanyId, String targetCompanyId) {
        if (actorCompanyId == null || actorCompanyId.isBlank() || !actorCompanyId.equals(targetCompanyId)) {
            throw new TenantAccessDeniedException(
                    "Cross-tenant access denied: company staff can only access their own organization."
            );
        }
    }

    public void assertCustomerAccess(String actorUserId, String targetCustomerId) {
        if (actorUserId == null || !actorUserId.equals(targetCustomerId)) {
            throw new TenantAccessDeniedException(
                    "Access denied: customers can only access their own resources."
            );
        }
    }

    public void assertAdminRole(QuoteWisePrincipal principal) {
        if (!"COMPANY_ADMIN".equals(principal.role()) && !"PLATFORM_ADMIN".equals(principal.role())) {
            throw new TenantAccessDeniedException(
                    "Only a Company Administrator is authorized to perform this action."
            );
        }
    }
}
