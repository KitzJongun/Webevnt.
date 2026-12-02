package com.eventku.javaservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record EmailRequest(
        @NotBlank(message = "to wajib diisi") @Email(message = "format email tidak valid") String to,
        @NotBlank(message = "name wajib diisi") String name,
        @NotBlank(message = "ticketCode wajib diisi") String ticketCode,
        @NotBlank(message = "eventName wajib diisi") String eventName,
        @NotBlank(message = "eventDate wajib diisi") String eventDate,
        @NotBlank(message = "location wajib diisi") String location,
        @NotBlank(message = "qrContent wajib diisi") String qrContent
) {
}
