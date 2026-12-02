package com.eventku.javaservice.dto;

public record QrDecodeResponse(
        boolean success,
        String content,
        String message
) {
}