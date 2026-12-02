package com.eventku.javaservice.dto;

import jakarta.validation.constraints.NotBlank;

public record QrRequest(
        @NotBlank(message = "content wajib diisi") String content
) {
}
