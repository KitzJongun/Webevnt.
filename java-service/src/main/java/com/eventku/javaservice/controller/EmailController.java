package com.eventku.javaservice.controller;

import com.eventku.javaservice.dto.EmailRequest;
import com.eventku.javaservice.dto.EmailResponse;
import com.eventku.javaservice.service.EmailSimulationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/email")
public class EmailController {

    private final EmailSimulationService emailSimulationService;

    public EmailController(EmailSimulationService emailSimulationService) {
        this.emailSimulationService = emailSimulationService;
    }

    @PostMapping("/send")
    public EmailResponse send(@Valid @RequestBody EmailRequest request) {
        return emailSimulationService.simulate(request);
    }
}
