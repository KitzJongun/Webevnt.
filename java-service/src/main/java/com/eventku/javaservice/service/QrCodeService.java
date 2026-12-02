package com.eventku.javaservice.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.EncodeHintType;
import com.google.zxing.MultiFormatReader;
import com.google.zxing.NotFoundException;
import com.google.zxing.Result;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.BufferedImageLuminanceSource;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Service
public class QrCodeService {

    private static final int QR_SIZE = 360;

    public String generateDataUri(String content) {
        return "data:image/png;base64," + Base64.getEncoder().encodeToString(generatePng(content));
    }

    public byte[] generatePng(String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Konten QR Code tidak boleh kosong.");
        }

        try {
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name());
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
            hints.put(EncodeHintType.MARGIN, 1);

            BitMatrix matrix = new QRCodeWriter().encode(content, BarcodeFormat.QR_CODE, QR_SIZE, QR_SIZE, hints);
            ByteArrayOutputStream output = new ByteArrayOutputStream();

            MatrixToImageWriter.writeToStream(matrix, "PNG", output);

            return output.toByteArray();
        } catch (WriterException | IOException exception) {
            throw new IllegalStateException("Gagal membuat QR Code: " + exception.getMessage(), exception);
        }
    }

    public String decode(String imageBase64) {
        if (imageBase64 == null || imageBase64.isBlank()) {
            throw new IllegalArgumentException("Gambar tidak boleh kosong.");
        }

        String base64 = imageBase64;
        int comma = base64.indexOf(',');
        if (comma >= 0) {
            base64 = base64.substring(comma + 1);
        }
        base64 = base64.replaceAll("\\s", "");

        byte[] bytes;
        try {
            bytes = Base64.getDecoder().decode(base64);
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Format base64 tidak valid.");
        }

        BufferedImage image;
        try {
            image = ImageIO.read(new ByteArrayInputStream(bytes));
        } catch (IOException exception) {
            throw new IllegalStateException("Gagal membaca gambar: " + exception.getMessage(), exception);
        }

        if (image == null) {
            throw new IllegalArgumentException("Gambar tidak dapat dibaca.");
        }

        // Coba beberapa orientasi (foto HP sering ter-rotasi via EXIF).
        int[] rotations = {0, 90, 180, 270};
        for (int rotation : rotations) {
            try {
                BufferedImage candidate = rotation == 0 ? image : rotate(image, rotation);
                BufferedImageLuminanceSource source = new BufferedImageLuminanceSource(candidate);
                BinaryBitmap bitmap = new BinaryBitmap(new HybridBinarizer(source));
                Result result = new MultiFormatReader().decode(bitmap);
                return result.getText();
            } catch (NotFoundException ignored) {
                // coba orientasi berikutnya
            } catch (Exception exception) {
                // coba orientasi berikutnya
            }
        }

        throw new IllegalStateException("QR Code tidak terdeteksi pada gambar. Pastikan QR terlihat jelas dan tidak blur.");
    }

    private BufferedImage rotate(BufferedImage source, int degrees) {
        double radians = Math.toRadians(degrees);
        int w = source.getWidth();
        int h = source.getHeight();
        int newW = (degrees == 90 || degrees == 270) ? h : w;
        int newH = (degrees == 90 || degrees == 270) ? w : h;

        BufferedImage result = new BufferedImage(newW, newH, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = result.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        AffineTransform transform = new AffineTransform();
        transform.translate((newW - w) / 2.0, (newH - h) / 2.0);
        transform.rotate(radians, w / 2.0, h / 2.0);
        g.drawImage(source, transform, null);
        g.dispose();
        return result;
    }
}
