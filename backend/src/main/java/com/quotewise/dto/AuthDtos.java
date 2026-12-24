package com.quotewise.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record CustomerRegisterRequest(
            @NotBlank @Size(min = 2, max = 150) String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            String phoneNumber,
            String businessName,
            String city,
            String state,
            String pinCode,
            String title
    ) {}

    public record CompanyRegisterRequest(
            @NotBlank @Size(min = 2, max = 150) String adminName,
            @NotBlank @Email String adminEmail,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotBlank @Size(min = 2, max = 180) String companyName,
            String tagline,
            String description,
            @NotBlank @Email String businessEmail,
            String phoneNumber,
            String website,
            @NotBlank String state,
            @NotBlank String city,
            String pinCode,
            String businessAddress,
            String businessType,
            String gstin,
            boolean supportsRemote,
            int yearEstablished,
            String teamSize
    ) {}

    public record UserDto(
            String id,
            String name,
            String email,
            String role,
            String companyId,
            String phoneNumber,
            String title,
            String status,
            String preferredLocale,
            boolean isDemo
    ) {}

    public record AuthResponse(
            UserDto user,
            String token
    ) {}
}
