package com.eventku.javaservice.dto;

public record QrResponse(
        boolean success,
        String content,
        String imageBase64
) {
}
