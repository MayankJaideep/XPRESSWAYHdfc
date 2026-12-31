package com.hdfc.xpressway.ai.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hdfc.xpressway.ai.dto.AiReviewSuggestion;
import com.hdfc.xpressway.insta.model.ServiceRequest;
import com.hdfc.xpressway.insta.repository.ServiceRequestRepository;
import com.hdfc.xpressway.loan.model.LoanApplication;
import com.hdfc.xpressway.loan.repository.LoanApplicationRepository;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class AiReviewService {

    private static final Logger log = LoggerFactory.getLogger(AiReviewService.class);

    private final LoanApplicationRepository loanRepository;
    private final ServiceRequestRepository serviceRequestRepository;
    private final ObjectMapper objectMapper;
    private final RestClient.Builder restClientBuilder;

    @Value("${app.ai.enabled:false}")
    private boolean aiEnabled;

    @Value("${app.ai.api-key:}")
    private String apiKey;

    @Value("${app.ai.base-url:https://api.openai.com/v1}")
    private String baseUrl;

    @Value("${app.ai.model:gpt-4o-mini}")
    private String model;

    @Value("${app.ai.timeout-ms:8000}")
    private int timeoutMs;

    public AiReviewService(LoanApplicationRepository loanRepository,
                           ServiceRequestRepository serviceRequestRepository,
                           ObjectMapper objectMapper) {
        this.loanRepository = loanRepository;
        this.serviceRequestRepository = serviceRequestRepository;
        this.objectMapper = objectMapper;
        this.restClientBuilder = RestClient.builder();
    }

    public AiReviewSuggestion suggestForLoan(String id) {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("Application id is required");
        LoanApplication app = loanRepository.findById(id.trim())
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found: " + id));
        requireAiConfigured();

        double income = n(app.getMonthlyIncome());
        double loan = n(app.getLoanAmount());
        double emi = n(app.getEmi());
        int tenure = app.getTenureMonths() == null ? 0 : app.getTenureMonths();
        double dti = income > 0 ? (emi / income) * 100.0 : 0.0;
        double lti = income > 0 ? loan / income : 0.0;

        Map<String, Object> redacted = new LinkedHashMap<>();
        redacted.put("applicationId", app.getId());
        redacted.put("employmentType", safeEnum(app.getEmploymentType()));
        redacted.put("journeyMode", safeEnum(app.getJourneyMode()));
        redacted.put("companyNamePresent", app.getCompanyName() != null && !app.getCompanyName().isBlank());
        redacted.put("monthlyIncome", income);
        redacted.put("loanAmount", loan);
        redacted.put("tenureMonths", tenure);
        redacted.put("emi", emi);
        redacted.put("emiToIncomePercent", round1(dti));
        redacted.put("loanToIncomeMultiple", round1(lti));
        redacted.put("status", safeEnum(app.getStatus()));
        redacted.put("callbackRequested", Boolean.TRUE.equals(app.getCallbackRequested()));
        redacted.put("hasRmCode", app.getRmCode() != null && !app.getRmCode().isBlank());
        redacted.put("hasAssistedNotes", app.getAssistedNotes() != null && !app.getAssistedNotes().isBlank());
        redacted.put("mobileMasked", maskMobile(app.getMobile()));
        redacted.put("emailMasked", maskEmail(app.getEmail()));
        redacted.put("panMasked", app.getPanMasked() != null ? app.getPanMasked() : app.getPanNumber());
        redacted.put("createdAt", app.getCreatedAt() == null ? null : app.getCreatedAt().toString());

        return callLlm("loan application", redacted);
    }

    public AiReviewSuggestion suggestForServiceRequest(String id) {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("Service request id is required");
        ServiceRequest req = serviceRequestRepository.findById(id.trim())
                .orElseThrow(() -> new IllegalArgumentException("Service request not found: " + id));
        requireAiConfigured();

        Map<String, Object> payload = parsePayload(req.getPayloadJson());
        long similar = serviceRequestRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(r -> !r.getId().equals(req.getId()))
                .filter(r -> r.getServiceType() == req.getServiceType())
                .filter(r -> req.getCustomerId() != null && req.getCustomerId().equalsIgnoreCase(r.getCustomerId()))
                .count();

        Map<String, Object> redacted = new LinkedHashMap<>();
        redacted.put("referenceNumber", req.getReferenceNumber());
        redacted.put("serviceType", safeEnum(req.getServiceType()));
        redacted.put("status", safeEnum(req.getStatus()));
        redacted.put("customerNamePresent", req.getCustomerName() != null && !req.getCustomerName().isBlank());
        redacted.put("customerIdMasked", maskId(req.getCustomerId()));
        redacted.put("mobileMasked", req.getMobile());
        redacted.put("payloadSummary", summarizePayload(payload));
        redacted.put("similarRequestCountForSameCustomerAndServiceType", similar);
        redacted.put("createdAt", req.getCreatedAt() == null ? null : req.getCreatedAt().toString());
        return callLlm("service request", redacted);
    }

    private AiReviewSuggestion callLlm(String kind, Map<String, Object> redacted) {
        String prompt = "You are an admin review assistant for a bank operations portal. " +
                "Given ONLY the redacted JSON, produce a concise review suggestion. " +
                "Do not invent facts. Do not mention missing PII. " +
                "Return STRICT JSON with keys: summary (string, <= 80 words), riskLevel (LOW|MEDIUM|HIGH), " +
                "flags (string array, max 6 short flags), suggestedDecision (APPROVE|REJECT|MANUAL_REVIEW), suggestedRemarks (string, <= 50 words). " +
                "Base the summary on the provided data and be specific but cautious.";

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("temperature", 0.2);
        body.put("messages", List.of(
                Map.of("role", "system", "content", prompt),
                Map.of("role", "user", "content", "Kind: " + kind + "\nRedacted data JSON:\n" + toJson(redacted))
        ));

        try {
            SimpleClientHttpRequestFactory rf = new SimpleClientHttpRequestFactory();
            rf.setConnectTimeout(Duration.ofMillis(Math.max(1000, timeoutMs)));
            rf.setReadTimeout(Duration.ofMillis(Math.max(1000, timeoutMs)));
            String raw = restClientBuilder.clone().requestFactory(rf).build()
                    .post()
                    .uri(baseUrl.replaceAll("/$", "") + "/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Bearer " + apiKey)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = readTree(raw);
            String content = root.path("choices").path(0).path("message").path("content").asText("");
            JsonNode json = extractJson(content);
            if (json == null || json.isMissingNode() || json.isEmpty()) {
                throw new IllegalStateException("AI returned an unreadable response");
            }

            String summary = text(json, "summary", null);
            if (summary == null || summary.isBlank()) throw new IllegalStateException("AI summary missing");
            String riskLevel = normalizeRisk(text(json, "riskLevel", "MEDIUM"));
            String decision = normalizeDecision(text(json, "suggestedDecision", "MANUAL_REVIEW"));
            String remarks = text(json, "suggestedRemarks", "Manual review recommended.");
            List<String> flags = readFlags(json.path("flags"));
            return new AiReviewSuggestion(trimTo(summary, 700), riskLevel, flags, decision, trimTo(remarks, 350), "AI");
        } catch (Exception e) {
            log.warn("AI suggestion failed: {}", e.toString());
            throw new IllegalStateException("AI suggestion unavailable: " + safeMessage(e), e);
        }
    }

    private void requireAiConfigured() {
        if (!aiEnabled) throw new IllegalStateException("AI suggestions are disabled. Set APP_AI_ENABLED=true.");
        if (apiKey == null || apiKey.isBlank()) throw new IllegalStateException("AI API key is missing. Set APP_AI_API_KEY.");
        if (baseUrl == null || baseUrl.isBlank()) throw new IllegalStateException("AI base URL is missing. Set APP_AI_BASE_URL.");
    }

    private Map<String, Object> parsePayload(String payloadJson) {
        if (payloadJson == null || payloadJson.isBlank()) return Map.of();
        try {
            return objectMapper.readValue(payloadJson, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            return Map.of();
        }
    }

    private Map<String, Object> summarizePayload(Map<String, Object> payload) {
        Map<String, Object> out = new LinkedHashMap<>();
        int i = 0;
        for (Map.Entry<String, Object> e : payload.entrySet()) {
            if (i++ >= 12) break;
            String k = e.getKey();
            Object v = e.getValue();
            String norm = k == null ? "" : k.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
            if (norm.contains("pin") || norm.contains("password") || norm.contains("otp")) {
                out.put(k, "[REDACTED]");
            } else if (v instanceof String s) {
                out.put(k, trimTo(s, 60));
            } else if (v instanceof Number || v instanceof Boolean) {
                out.put(k, v);
            } else if (v == null) {
                out.put(k, null);
            } else {
                out.put(k, "[" + v.getClass().getSimpleName() + "]");
            }
        }
        return out;
    }

    private JsonNode extractJson(String content) {
        if (content == null) return null;
        String s = content.trim();
        if (s.startsWith("```")) {
            int first = s.indexOf('{');
            int last = s.lastIndexOf('}');
            if (first >= 0 && last > first) s = s.substring(first, last + 1);
        }
        int first = s.indexOf('{');
        int last = s.lastIndexOf('}');
        if (first < 0 || last <= first) return null;
        return readTree(s.substring(first, last + 1));
    }

    private JsonNode readTree(String raw) {
        try { return objectMapper.readTree(raw); } catch (Exception e) { return objectMapper.createObjectNode(); }
    }

    private List<String> readFlags(JsonNode node) {
        List<String> out = new ArrayList<>();
        if (node == null || !node.isArray()) return out;
        for (JsonNode n : node) {
            if (n.isTextual() && !n.asText().isBlank()) out.add(trimTo(n.asText().trim(), 120));
            if (out.size() >= 6) break;
        }
        return out;
    }

    private String normalizeRisk(String v) {
        String u = v == null ? "" : v.trim().toUpperCase(Locale.ROOT);
        return switch (u) { case "HIGH", "MEDIUM", "LOW" -> u; default -> "MEDIUM"; };
    }

    private String normalizeDecision(String v) {
        String u = v == null ? "" : v.trim().toUpperCase(Locale.ROOT).replace(' ', '_');
        return switch (u) { case "APPROVE", "APPROVED" -> "APPROVE"; case "REJECT", "REJECTED" -> "REJECT"; default -> "MANUAL_REVIEW"; };
    }

    private String text(JsonNode node, String field, String fallback) {
        JsonNode v = node.get(field);
        if (v == null || v.isNull() || !v.isTextual() || v.asText().isBlank()) return fallback;
        return v.asText().trim();
    }

    private String toJson(Object o) { try { return objectMapper.writeValueAsString(o); } catch (Exception e) { return "{}"; } }
    private double n(Double v) { return v == null ? 0.0 : v; }
    private String safeEnum(Object e) { return e == null ? "UNKNOWN" : String.valueOf(e); }
    private double round1(double v) { return Math.round(v * 10.0) / 10.0; }
    private String trimTo(String s, int max) { if (s == null) return null; return s.length() <= max ? s : s.substring(0, max - 3) + "..."; }
    private String safeMessage(Exception e) {
        String m = e.getMessage();
        if (m == null || m.isBlank()) return e.getClass().getSimpleName();
        return trimTo(m, 180);
    }

    private String maskEmail(String email) {
        if (email == null || email.isBlank() || !email.contains("@")) return "masked";
        String[] parts = email.split("@", 2);
        String local = parts[0];
        String domain = parts[1];
        String head = local.length() <= 2 ? local.substring(0, 1) + "*" : local.substring(0, 2) + "***";
        return head + "@" + domain;
    }

    private String maskMobile(String mobile) {
        if (mobile == null || mobile.isBlank()) return "masked";
        String digits = mobile.replaceAll("\\D", "");
        if (digits.length() < 4) return "******";
        return "XXXXXX" + digits.substring(digits.length() - 4);
    }

    private String maskId(String id) {
        if (id == null || id.isBlank()) return "masked";
        String t = id.trim();
        if (t.length() <= 4) return "****";
        return "****" + t.substring(t.length() - 4);
    }
}
