package com.eventku.javaservice.service;

import com.eventku.javaservice.dto.EmailRequest;
import com.eventku.javaservice.dto.EmailResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class EmailSimulationService {

    private static final Logger log = LoggerFactory.getLogger(EmailSimulationService.class);

    private final QrCodeService qrCodeService;
    private final Path storageDirectory;

    public EmailSimulationService(
            QrCodeService qrCodeService,
            @Value("${app.email.storage:emails}") String storageDirectory
    ) {
        this.qrCodeService = qrCodeService;
        this.storageDirectory = Path.of(storageDirectory);
    }

    public EmailResponse simulate(EmailRequest request) {
        String qrImage = qrCodeService.generateDataUri(request.qrContent());
        String html = renderEmail(request, qrImage);

        try {
            Files.createDirectories(storageDirectory);

            String safeTicketCode = request.ticketCode().replaceAll("[^a-zA-Z0-9_-]", "_");
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss-SSS"));
            Path file = storageDirectory
                    .resolve(timestamp + "-" + safeTicketCode + ".html")
                    .toAbsolutePath()
                    .normalize();

            Files.writeString(file, html, StandardCharsets.UTF_8);

            log.info("SIMULASI EMAIL | to={} | ticket={} | event={} | preview={}",
                    request.to(), request.ticketCode(), request.eventName(), file);

            return new EmailResponse(
                    true,
                    "Simulasi email berhasil dibuat untuk " + request.to() + ".",
                    file.toString(),
                    qrImage,
                    OffsetDateTime.now().toString()
            );
        } catch (IOException exception) {
            throw new IllegalStateException("Gagal menyimpan simulasi email: " + exception.getMessage(), exception);
        }
    }

    private String renderEmail(EmailRequest request, String qrImage) {
        String template = """
                <!DOCTYPE html>
                <html lang="id">
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <title>Tiket {{EVENT_NAME}}</title>
                </head>
                <body style="margin:0;padding:0;background:#F8F9FA;font-family:Arial,Helvetica,sans-serif;color:#0B1B50;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8F9FA;padding:32px 16px;">
                    <tr>
                      <td align="center">
                        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 18px 50px rgba(11,27,80,0.10);">
                          <tr>
                            <td style="background:#0B1B50;padding:30px 36px;">
                              <div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">eventku<span style="color:#6EA8FE;">.</span></div>
                              <div style="font-size:12px;color:#B9C6E8;margin-top:6px;letter-spacing:1.5px;text-transform:uppercase;">E-Ticket Resmi</div>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:34px 36px 10px 36px;">
                              <p style="margin:0 0 8px 0;font-size:14px;color:#5C6B8A;">Halo, {{NAME}}</p>
                              <h1 style="margin:0;font-size:26px;line-height:1.3;color:#0B1B50;">{{EVENT_NAME}}</h1>
                              <p style="margin:10px 0 0 0;font-size:14px;color:#5C6B8A;">Terima kasih telah memesan tiket. Tunjukkan QR Code di bawah ini kepada petugas saat memasuki venue.</p>
                            </td>
                          </tr>
                          <tr>
                            <td align="center" style="padding:24px 36px;">
                              <div style="display:inline-block;padding:18px;border:1px solid #E6EAF2;border-radius:20px;background:#ffffff;">
                                <img src="{{QR_IMAGE}}" width="230" height="230" alt="QR Code Tiket" style="display:block;border-radius:8px;">
                              </div>
                              <div style="margin-top:14px;font-size:13px;color:#5C6B8A;">Kode Tiket</div>
                              <div style="font-size:20px;font-weight:800;letter-spacing:2px;color:#0A58CA;margin-top:4px;">{{TICKET_CODE}}</div>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:0 36px 30px 36px;">
                              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4F7FE;border-radius:16px;padding:18px;">
                                <tr>
                                  <td style="padding:8px 12px;font-size:13px;color:#5C6B8A;width:110px;">Tanggal</td>
                                  <td style="padding:8px 12px;font-size:14px;font-weight:700;color:#0B1B50;">{{EVENT_DATE}}</td>
                                </tr>
                                <tr>
                                  <td style="padding:8px 12px;font-size:13px;color:#5C6B8A;">Lokasi</td>
                                  <td style="padding:8px 12px;font-size:14px;font-weight:700;color:#0B1B50;">{{LOCATION}}</td>
                                </tr>
                                <tr>
                                  <td style="padding:8px 12px;font-size:13px;color:#5C6B8A;">Nama Tamu</td>
                                  <td style="padding:8px 12px;font-size:14px;font-weight:700;color:#0B1B50;">{{NAME}}</td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:0 36px 32px 36px;">
                              <div style="border-left:4px solid #0A58CA;padding:10px 0 10px 14px;font-size:12px;line-height:1.6;color:#5C6B8A;">
                                Ini adalah email simulasi yang dibuat oleh Java Service. QR Code dapat dipindai oleh Petugas melalui halaman Scanner.
                              </div>
                            </td>
                          </tr>
                          <tr>
                            <td style="background:#F8F9FA;padding:18px 36px;text-align:center;font-size:11px;color:#93A0B9;">
                              &copy; 2026 Eventku. Nikmati momennya, bukan antreannya.
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """;

        return template
                .replace("{{NAME}}", escape(request.name()))
                .replace("{{EVENT_NAME}}", escape(request.eventName()))
                .replace("{{EVENT_DATE}}", escape(request.eventDate()))
                .replace("{{LOCATION}}", escape(request.location()))
                .replace("{{TICKET_CODE}}", escape(request.ticketCode()))
                .replace("{{QR_IMAGE}}", qrImage);
    }

    private String escape(String value) {
        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
