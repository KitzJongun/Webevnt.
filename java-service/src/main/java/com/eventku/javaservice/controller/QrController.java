package com.eventku.javaservice.controller;

import com.eventku.javaservice.dto.QrDecodeRequest;
import com.eventku.javaservice.dto.QrDecodeResponse;
import com.eventku.javaservice.dto.QrRequest;
import com.eventku.javaservice.dto.QrResponse;
import com.eventku.javaservice.service.QrCodeService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/qr")
public class QrController {

    private final QrCodeService qrCodeService;

    public QrController(QrCodeService qrCodeService) {
        this.qrCodeService = qrCodeService;
    }

    @PostMapping("/generate")
    public QrResponse generate(@Valid @RequestBody QrRequest request) {
        return new QrResponse(
                true,
                request.content(),
                qrCodeService.generateDataUri(request.content())
        );
    }

    @PostMapping("/decode")
    public QrDecodeResponse decode(@Valid @RequestBody QrDecodeRequest request) {
        String content = qrCodeService.decode(request.imageBase64());
        return new QrDecodeResponse(true, content, "QR Code berhasil dibaca.");
    }
}
