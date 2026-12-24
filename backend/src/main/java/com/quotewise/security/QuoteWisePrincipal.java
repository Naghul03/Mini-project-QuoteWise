package com.quotewise.security;

import java.security.Principal;

public record QuoteWisePrincipal(
        String userId,
        String email,
        String role,
        String companyId,
        String name
) implements Principal {
    @Override
    public String getName() {
        return userId;
    }
}
