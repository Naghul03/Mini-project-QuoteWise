package com.quotewise.controller;

import com.quotewise.config.AiProperties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    private final AiProperties aiProperties;

    @Value("${spring.profiles.active:mysql}")
    private String activeProfile;

    @Value("${quotewise.demo.seed-enabled:true}")
    private boolean demoSeedEnabled;

    public HealthController(AiProperties aiProperties) {
        this.aiProperties = aiProperties;
    }

    @GetMapping
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "quotewise-ai-backend",
                "aiMode", aiProperties.getMode(),
                "dbProfile", activeProfile,
                "demoSeedEnabled", demoSeedEnabled
        );
    }
}
