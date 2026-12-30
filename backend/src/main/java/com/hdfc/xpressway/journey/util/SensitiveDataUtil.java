package com.hdfc.xpressway.journey.util;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class SensitiveDataUtil {

    private static final Set<String> CARD_KEYS = Set.of(
            "cardnumber", "debitcardnumber", "creditcardnumber", "cardno", "cardnum");
    private static final Set<String> PAN_KEYS = Set.of("pan", "pannumber", "pancard");
    private static final Set<String> MOBILE_KEYS = Set.of(
            "mobile", "mobileno", "mobilenumber", "phone", "phonenumber", "contact",
            "contactnumber", "customermobile", "registeredmobile");
    private static final Set<String> PIN_KEYS = Set.of(
            "pin", "newpin", "confirmpin", "cardpin", "atmpin");

    private final PanEncryptionUtil panEncryptionUtil;

    public SensitiveDataUtil(PanEncryptionUtil panEncryptionUtil) {
        this.panEncryptionUtil = panEncryptionUtil;
    }

    public String maskCardNumber(String raw) {
        if (raw == null) return null;
        String value = raw.trim();
        if (value.isEmpty() || isAlreadyMasked(value)) return value;
        String digits = value.replaceAll("\\D", "");
        if (digits.length() < 4) return "X".repeat(digits.length());
        String last4 = digits.substring(digits.length() - 4);
        if (digits.length() == 16) return "XXXX XXXX XXXX " + last4;
        return "X".repeat(digits.length() - 4) + last4;
    }

    public String maskMobile(String raw) {
        if (raw == null) return null;
        String value = raw.trim();
        if (value.isEmpty() || isAlreadyMasked(value)) return value;
        String digits = value.replaceAll("\\D", "");
        if (digits.length() < 4) return "X".repeat(digits.length());
        return "XXXXXX" + digits.substring(digits.length() - 4);
    }

    public Map<String, Object> sanitize(Map<String, Object> data) {
        if (data == null) return new LinkedHashMap<>();
        Map<String, Object> result = new LinkedHashMap<>();
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            String key = entry.getKey();
            if (key == null) continue;
            String normalized = normalizeKey(key);
            Object value = entry.getValue();
            if (value instanceof Map<?, ?> nested) {
                Map<String, Object> copy = new LinkedHashMap<>();
                nested.forEach((k, v) -> copy.put(String.valueOf(k), v));
                value = sanitize(copy);
            } else if (value instanceof String text) {
                if (PAN_KEYS.contains(normalized)) {
                    value = isAlreadyMasked(text) ? text : panEncryptionUtil.maskPan(text);
                } else if (CARD_KEYS.contains(normalized)) {
                    value = maskCardNumber(text);
                } else if (MOBILE_KEYS.contains(normalized)) {
                    value = maskMobile(text);
                } else if (PIN_KEYS.contains(normalized)) {
                    value = "••••";
                }
            }
            result.put(key, value);
        }
        return result;
    }

    private boolean isAlreadyMasked(String value) {
        return value.contains("*") || value.contains("•") || value.contains("XXXX");
    }

    private String normalizeKey(String key) {
        return key.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
    }
}
