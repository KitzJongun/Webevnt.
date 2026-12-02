package com.eventku.javaservice.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.OffsetDateTime;
import java.util.Map;

@RestController
public class HealthController {

    @GetMapping({"/", "/health"})
    public Map<String, String> health() {
        return Map.of(
                "service", "eventku-java-service",
                "status", "UP",
                "time", OffsetDateTime.now().toString()
        );
    }
}
