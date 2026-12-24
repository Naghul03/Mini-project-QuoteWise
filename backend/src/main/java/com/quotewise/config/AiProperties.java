package com.quotewise.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "quotewise.ai")
public class AiProperties {
    /**
     * Supported modes: mock, gemini, openai, local
     */
    private String mode = "mock";

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }
}
