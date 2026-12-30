package com.hdfc.xpressway.insta.service;

import com.hdfc.xpressway.insta.dto.ServiceRequestInput;
import com.hdfc.xpressway.insta.model.RequestStatus;
import com.hdfc.xpressway.insta.model.ServiceRequest;
import com.hdfc.xpressway.insta.model.ServiceType;
import com.hdfc.xpressway.insta.repository.ServiceRequestRepository;
import com.hdfc.xpressway.journey.util.PanEncryptionUtil;
import com.hdfc.xpressway.journey.util.SensitiveDataUtil;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.Year;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class ServiceRequestService {

    private static final String REFERENCE_ALPHABET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final int REFERENCE_SUFFIX_LENGTH = 4;

    private final ServiceRequestRepository repository;
    private final PanEncryptionUtil panEncryptionUtil;
    private final SensitiveDataUtil sensitiveDataUtil;
    private final SecureRandom random = new SecureRandom();

    public ServiceRequestService(ServiceRequestRepository repository, PanEncryptionUtil panEncryptionUtil,
                                 SensitiveDataUtil sensitiveDataUtil) {
        this.repository = repository;
        this.panEncryptionUtil = panEncryptionUtil;
        this.sensitiveDataUtil = sensitiveDataUtil;
    }

    public ServiceRequest submit(ServiceRequestInput input) { return submit(input, null); }

    public ServiceRequest submit(ServiceRequestInput input, String customerEmail) {
        ServiceRequest request = new ServiceRequest();
        request.setReferenceNumber(generateReferenceNumber());
        request.setServiceType(input.serviceType());
        request.setCustomerName(input.customerName().trim());
        request.setMobile(sensitiveDataUtil.maskMobile(input.mobile().trim()));
        request.setCustomerId(input.customerId().trim());
        request.setCustomerEmail(normalizeCustomerEmail(customerEmail));
        request.setPayloadJson(sanitizePayload(input.payloadJson()));
        request.setStatus(RequestStatus.SUBMITTED);
        request.setCreatedAt(Instant.now());
        return repository.save(request);
    }

    public Optional<ServiceRequest> track(String referenceNumber) {
        if (referenceNumber == null || referenceNumber.isBlank()) return Optional.empty();
        return repository.findByReferenceNumber(referenceNumber.trim().toUpperCase(Locale.ROOT));
    }

    public List<ServiceRequest> getAll(ServiceType serviceType, RequestStatus status) {
        return repository.findAllByOrderByCreatedAtDesc().stream()
                .filter(request -> serviceType == null || request.getServiceType() == serviceType)
                .filter(request -> status == null || request.getStatus() == status)
                .toList();
    }

    public List<ServiceRequest> getByCustomer(String customerEmail) {
        String email = normalizeCustomerEmail(customerEmail);
        if (email == null) return List.of();
        return repository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    public ServiceRequest updateStatus(String id, RequestStatus status, String remarks) {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("Service request id is required");
        if (status == null) throw new IllegalArgumentException("Status is required");
        ServiceRequest request = repository.findById(id.trim())
                .orElseThrow(() -> new IllegalArgumentException("Service request not found: " + id));
        request.setStatus(status);
        String normalizedRemarks = remarks == null ? null : remarks.trim();
        request.setAdminRemarks(normalizedRemarks == null || normalizedRemarks.isEmpty() ? null : normalizedRemarks);
        return repository.save(request);
    }

    // Strip raw PAN from payloadJson if present; keep masked
    private String sanitizePayload(String payloadJson) {
        if (payloadJson == null) return "{}";
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            java.util.Map<String, Object> map = mapper.readValue(payloadJson, new com.fasterxml.jackson.core.type.TypeReference<java.util.Map<String, Object>>() {});
            Object pan = null;
            for (String k : List.of("panNumber", "pan", "pan_number")) { if (map.containsKey(k)) { pan = map.remove(k); break; } }
            if (pan != null) {
                String raw = String.valueOf(pan);
                map.put("panMasked", panEncryptionUtil.maskPan(raw));
            }
            return mapper.writeValueAsString(sensitiveDataUtil.sanitize(map));
        } catch (Exception e) { return payloadJson.trim(); }
    }

    private String normalizeCustomerEmail(String customerEmail) {
        if (customerEmail == null) return null;
        String trimmed = customerEmail.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String generateReferenceNumber() {
        String prefix = "SRN-" + Year.now().getValue() + "-";
        String reference;
        do {
            StringBuilder suffix = new StringBuilder(REFERENCE_SUFFIX_LENGTH);
            for (int i = 0; i < REFERENCE_SUFFIX_LENGTH; i++) {
                suffix.append(REFERENCE_ALPHABET.charAt(random.nextInt(REFERENCE_ALPHABET.length())));
            }
            reference = prefix + suffix;
        } while (repository.existsByReferenceNumber(reference));
        return reference;
    }
}
