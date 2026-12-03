package com.hdfc.xpressway.journey.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import java.util.Locale;
import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class PanEncryptionUtil {

    private static final String ALGORITHM = "AES/ECB/PKCS5Padding";

    @Value("${app.security.pan-encryption-key:XpressHdfc2026SecretKey32Bytes!!}")
    private String encryptionKey;

    public String encryptPan(String rawPan) {
        if (rawPan == null || rawPan.isBlank()) return null;
        String normalized = normalize(rawPan);
        try {
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, keySpec());
            byte[] encrypted = cipher.doFinal(normalized.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(encrypted);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to encrypt PAN", ex);
        }
    }

    public String decryptPan(String encryptedPan) {
        if (encryptedPan == null || encryptedPan.isBlank()) return null;
        try {
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, keySpec());
            byte[] decoded = Base64.getDecoder().decode(encryptedPan);
            return new String(cipher.doFinal(decoded), StandardCharsets.UTF_8);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to decrypt PAN", ex);
        }
    }

    public String maskPan(String rawPan) {
        if (rawPan == null) return null;
        String pan = normalize(rawPan);
        if (pan.length() != 10) return "**********";
        return pan.substring(0, 5) + "****" + pan.substring(9);
    }

    public String normalize(String rawPan) {
        return rawPan == null ? null : rawPan.trim().toUpperCase(Locale.ROOT);
    }

    private SecretKeySpec keySpec() throws Exception {
        byte[] key = encryptionKey.getBytes(StandardCharsets.UTF_8);
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        key = sha.digest(key);
        key = Arrays.copyOf(key, 32); // AES-256
        return new SecretKeySpec(key, "AES");
    }
}
