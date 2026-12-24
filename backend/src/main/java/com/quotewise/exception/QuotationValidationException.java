package com.quotewise.exception;

public class QuotationValidationException extends RuntimeException {
    public QuotationValidationException(String message) {
        super(message);
    }
}
