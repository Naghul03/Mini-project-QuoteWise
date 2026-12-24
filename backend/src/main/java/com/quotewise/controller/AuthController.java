package com.quotewise.controller;

import com.quotewise.dto.AuthDtos.*;
import com.quotewise.security.JwtAuthFilter;
import com.quotewise.security.QuoteWisePrincipal;
import com.quotewise.service.AuthService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Value("${quotewise.security.cookie-secure:false}")
    private boolean cookieSecure;

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register/customer")
    public AuthResponse registerCustomer(
            @Valid @RequestBody CustomerRegisterRequest req,
            HttpServletResponse response
    ) {
        AuthResponse res = authService.registerCustomer(req);
        attachJwtCookie(response, res.token());
        return res;
    }

    @PostMapping("/register/company")
    public AuthResponse registerCompany(
            @Valid @RequestBody CompanyRegisterRequest req,
            HttpServletResponse response
    ) {
        AuthResponse res = authService.registerCompany(req);
        attachJwtCookie(response, res.token());
        return res;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req, HttpServletResponse response) {
        AuthResponse res = authService.login(req);
        attachJwtCookie(response, res.token());
        return res;
    }

    @PostMapping("/demo-login/{userId}")
    public AuthResponse demoLogin(@PathVariable String userId, HttpServletResponse response) {
        AuthResponse res = authService.loginDemo(userId);
        attachJwtCookie(response, res.token());
        return res;
    }

    @GetMapping("/demo-accounts")
    public List<UserDto> demoAccounts() {
        return authService.listDemoAccounts();
    }

    @PostMapping("/logout")
    public Map<String, String> logout(HttpServletResponse response) {
        ResponseCookie cleared = ResponseCookie.from(JwtAuthFilter.COOKIE_NAME, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cleared.toString());
        return Map.of("message", "Logged out successfully.");
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal QuoteWisePrincipal principal) {
        if (principal == null) {
            return null;
        }
        return authService.getUserDto(principal.userId());
    }

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "");
        return Map.of(
                "status", "SIMULATED",
                "message", "Password recovery email delivery is simulated in local mode for " + email + ". Contact your administrator or use registration."
        );
    }

    private void attachJwtCookie(HttpServletResponse response, String token) {
        ResponseCookie cookie = ResponseCookie.from(JwtAuthFilter.COOKIE_NAME, token)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .maxAge(86400)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
