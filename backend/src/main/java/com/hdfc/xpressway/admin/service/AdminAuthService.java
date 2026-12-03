package com.hdfc.xpressway.admin.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hdfc.xpressway.admin.config.AdminUnauthorizedException;
import com.hdfc.xpressway.admin.dto.AdminAuthPayload;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class AdminAuthService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final String JWT_HEADER = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

    @Value("${app.admin.email:admin@hdfc.bank.in}")
    private String adminEmail;

    @Value("${app.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${app.admin.secret:hdfc-xpressway-admin-secret-key-change-in-prod}")
    private String secret;

    @Value("${app.admin.token-ttl-seconds:28800}")
    private long tokenTtlSeconds;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public AdminAuthPayload login(String email, String password) {
        String candidateEmail = email == null ? "" : email.trim().toLowerCase();
        String candidatePassword = password == null ? "" : password;
        boolean emailMatches = constantTimeEquals(
                candidateEmail.getBytes(StandardCharsets.UTF_8),
                adminEmail.trim().toLowerCase().getBytes(StandardCharsets.UTF_8));
        boolean passwordMatches = constantTimeEquals(
                candidatePassword.getBytes(StandardCharsets.UTF_8),
                adminPassword.getBytes(StandardCharsets.UTF_8));
        if (!emailMatches || !passwordMatches) {
            throw new AdminUnauthorizedException("Invalid admin credentials");
        }
        return new AdminAuthPayload(createToken(candidateEmail), candidateEmail, tokenTtlSeconds);
    }

    public String requireAdmin(String rawAuthorization) {
        String token = extractToken(rawAuthorization);
        if (token == null || token.isBlank()) {
            throw new AdminUnauthorizedException("Admin authentication required");
        }
        return verifyToken(token);
    }

    public boolean isValidAdminToken(String rawAuthorization) {
        try {
            requireAdmin(rawAuthorization);
            return true;
        } catch (AdminUnauthorizedException ex) {
            return false;
        }
    }

    private String createToken(String email) {
        long issuedAt = Instant.now().getEpochSecond();
        long expiresAt = issuedAt + tokenTtlSeconds;
        Map<String, Object> claims = new LinkedHashMap<>();
        claims.put("sub", email);
        claims.put("iat", issuedAt);
        claims.put("exp", expiresAt);
        try {
            String encodedHeader = base64Url(JWT_HEADER.getBytes(StandardCharsets.UTF_8));
            String encodedPayload = base64Url(objectMapper.writeValueAsBytes(claims));
            String signingInput = encodedHeader + "." + encodedPayload;
            String signature = base64Url(sign(signingInput));
            return signingInput + "." + signature;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to create admin token", ex);
        }
    }

    private String verifyToken(String token) {
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3) {
            throw new AdminUnauthorizedException("Malformed admin token");
        }
        String signingInput = parts[0] + "." + parts[1];
        byte[] expectedSignature = sign(signingInput);
        byte[] providedSignature;
        try {
            providedSignature = Base64.getUrlDecoder().decode(parts[2]);
        } catch (IllegalArgumentException ex) {
            throw new AdminUnauthorizedException("Malformed admin token");
        }
        if (!constantTimeEquals(expectedSignature, providedSignature)) {
            throw new AdminUnauthorizedException("Invalid admin token signature");
        }
        try {
            JsonNode payload = objectMapper.readTree(
                    Base64.getUrlDecoder().decode(parts[1]));
            long expiresAt = payload.path("exp").asLong(0);
            if (expiresAt <= Instant.now().getEpochSecond()) {
                throw new AdminUnauthorizedException("Admin session expired");
            }
            String subject = payload.path("sub").asText("");
            if (!subject.equalsIgnoreCase(adminEmail.trim())) {
                throw new AdminUnauthorizedException("Invalid admin token subject");
            }
            return subject;
        } catch (AdminUnauthorizedException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AdminUnauthorizedException("Malformed admin token");
        }
    }

    private String extractToken(String rawAuthorization) {
        if (rawAuthorization == null) {
            return null;
        }
        String value = rawAuthorization.trim();
        if (value.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return value.substring(7).trim();
        }
        return value;
    }

    private byte[] sign(String signingInput) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), HMAC_ALGORITHM));
            return mac.doFinal(signingInput.getBytes(StandardCharsets.UTF_8));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to sign admin token", ex);
        }
    }

    private String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private boolean constantTimeEquals(byte[] left, byte[] right) {
        return MessageDigest.isEqual(left, right);
    }
}
