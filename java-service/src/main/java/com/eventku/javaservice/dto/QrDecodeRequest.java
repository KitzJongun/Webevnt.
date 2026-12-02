package com.eventku.javaservice.dto;

import jakarta.validation.constraints.NotBlank;

public record QrDecodeRequest(
        @NotBlank String imageBase64
) {
}