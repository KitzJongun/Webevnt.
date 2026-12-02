package com.eventku.javaservice.dto;

public record EmailResponse(
        boolean success,
        String message,
        String previewFile,
        String qrImageBase64,
        String sentAt
) {
}
