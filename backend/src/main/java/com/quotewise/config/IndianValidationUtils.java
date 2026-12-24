package com.quotewise.config;

import com.quotewise.exception.QuotationValidationException;

import java.util.regex.Pattern;

public final class IndianValidationUtils {
    private static final Pattern INDIAN_MOBILE = Pattern.compile("^(\\+91[\\-\\s]?)?[6-9]\\d{9}$");
    private static final Pattern INDIAN_PIN = Pattern.compile("^[1-9][0-9]{5}$");
    private static final Pattern INDIAN_GSTIN = Pattern.compile("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$");

    private IndianValidationUtils() {}

    public static void validatePhoneOptional(String phone) {
        if (phone == null || phone.isBlank()) return;
        String cleaned = phone.replaceAll("\\s+", "");
        if (!INDIAN_MOBILE.matcher(cleaned).matches()) {
            throw new QuotationValidationException("Enter a valid 10-digit Indian mobile number (e.g. +91 98401 22310).");
        }
    }

    public static void validatePinCodeOptional(String pinCode) {
        if (pinCode == null || pinCode.isBlank()) return;
        if (!INDIAN_PIN.matcher(pinCode.trim()).matches()) {
            throw new QuotationValidationException("Enter a valid 6-digit Indian PIN code (e.g. 600006).");
        }
    }

    public static void validateGstinOptional(String gstin) {
        if (gstin == null || gstin.isBlank()) return;
        if (!INDIAN_GSTIN.matcher(gstin.trim().toUpperCase()).matches()) {
            throw new QuotationValidationException("Invalid GSTIN format (15 alphanumeric characters expected, or leave blank).");
        }
    }
}
