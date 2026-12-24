package com.quotewise.controller;

import com.quotewise.ai.AIProvider;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final AIProvider aiProvider;

    public AiController(AIProvider aiProvider) {
        this.aiProvider = aiProvider;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of(
                "aiMode", aiProvider.getMode(),
                "isSimulated", "mock".equalsIgnoreCase(aiProvider.getMode())
        );
    }
}
