package com.hdfc.xpressway.journey.service;

import com.hdfc.xpressway.insta.model.ServiceType;
import com.hdfc.xpressway.journey.dto.DraftJourneyInput;
import com.hdfc.xpressway.journey.dto.ResumeJourneyPayload;
import com.hdfc.xpressway.journey.dto.ResumeLinkPayload;
import com.hdfc.xpressway.journey.dto.SubmitJourneyInput;
import com.hdfc.xpressway.journey.exception.InvalidResumeLinkException;
import com.hdfc.xpressway.journey.exception.LinkExpiredException;
import com.hdfc.xpressway.journey.model.JourneyStatus;
import com.hdfc.xpressway.journey.model.ServiceJourney;
import com.hdfc.xpressway.journey.repository.ServiceJourneyRepository;
import com.hdfc.xpressway.journey.util.PanEncryptionUtil;
import com.hdfc.xpressway.journey.util.SensitiveDataUtil;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class ServiceJourneyService {

    private static final String SRN_ALPHABET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final int SRN_SUFFIX_LENGTH = 6;
    private static final Set<String> PAN_KEYS = Set.of("panNumber", "pan", "pan_number", "pancard");

    private final ServiceJourneyRepository repository;
    private final PanEncryptionUtil panEncryptionUtil;
    private final SensitiveDataUtil sensitiveDataUtil;
    private final SecureRandom random = new SecureRandom();

    @Value("${app.journey.link-expiry-minutes:5}")
    private long expiryMinutes;

    @Value("${app.journey.resume-base-url:http://localhost:3000/resume/}")
    private String resumeBaseUrl;

    public ServiceJourneyService(ServiceJourneyRepository repository, PanEncryptionUtil panEncryptionUtil,
                                 SensitiveDataUtil sensitiveDataUtil) {
        this.repository = repository;
        this.panEncryptionUtil = panEncryptionUtil;
        this.sensitiveDataUtil = sensitiveDataUtil;
    }

    public ResumeLinkPayload saveDraftAndGenerateLink(DraftJourneyInput input, String customerEmail) {
        Instant now = Instant.now();
        ServiceJourney journey = resolveDraftJourney(input);
        if (journey.getCreatedAt() == null) journey.setCreatedAt(now);

        journey.setServiceType(input.serviceType());
        journey.setUserName(trim(input.userName()));
        journey.setMobile(sensitiveDataUtil.maskMobile(trim(input.mobile())));
        journey.setCustomerId(trim(input.customerId()));
        if (isBlank(journey.getSrnNumber())) journey.setSrnNumber(generateSrn());
        journey.setCustomerEmail(normalizeEmail(customerEmail != null ? customerEmail : journey.getCustomerEmail()));

        String token = UUID.randomUUID().toString();
        journey.setResumeToken(token);
        journey.setTokenUsed(false);
        journey.setStatus(JourneyStatus.LINK_ACTIVE);
        journey.setExpiresAt(now.plus(expiryMinutes, ChronoUnit.MINUTES));
        journey.setUpdatedAt(now);

        applyPanAndFormData(journey, input.panNumber(), input.formData());
        journey.addEvent("LINK_GENERATED", "Continuation link generated for SRN " + journey.getSrnNumber(), "CUSTOMER");
        if (journey.getEvents().stream().noneMatch(e -> "DRAFT_CREATED".equals(e.getEventType()))) {
            journey.getEvents().add(0, new com.hdfc.xpressway.journey.model.JourneyEvent("DRAFT_CREATED", "Draft journey initiated", "CUSTOMER"));
        }

        ServiceJourney saved = repository.save(journey);
        String url = resumeBaseUrl.endsWith("/") ? resumeBaseUrl + saved.getResumeToken() : resumeBaseUrl + "/" + saved.getResumeToken();
        return new ResumeLinkPayload(saved.getSrnNumber(), saved.getResumeToken(), url, saved.getExpiresAt());
    }

    public ResumeJourneyPayload accessResumeLink(String token) {
        if (isBlank(token)) throw new InvalidResumeLinkException("Invalid or non-existent banking link");
        ServiceJourney journey = repository.findByResumeToken(token.trim())
                .orElseThrow(() -> new InvalidResumeLinkException("Invalid or non-existent banking link"));

        Instant now = Instant.now();
        if (journey.isTokenUsed() || journey.getStatus() == JourneyStatus.SUBMITTED
                || journey.getStatus() == JourneyStatus.APPROVED
                || journey.getStatus() == JourneyStatus.UNDER_REVIEW) {
            return toResumePayload(journey, 0);
        }

        if (journey.getStatus() == JourneyStatus.LINK_DISABLED
                || (journey.getExpiresAt() != null && now.isAfter(journey.getExpiresAt()))) {
            disableIfNeeded(journey, "AUTO_EXPIRED_DISABLED", "Link automatically disabled after exceeding allowed time window", "SYSTEM");
            repository.save(journey);
            throw new LinkExpiredException("This continuation link has expired and been disabled for security");
        }

        journey.setStatus(JourneyStatus.LINK_OPENED);
        journey.setUpdatedAt(now);
        journey.addEvent("LINK_OPENED", "Resume link opened by customer", "CUSTOMER");
        repository.save(journey);
        long remaining = Math.max(0, Duration.between(now, journey.getExpiresAt()).getSeconds());
        return toResumePayload(journey, remaining);
    }

    public ServiceJourney submitJourney(SubmitJourneyInput input, String customerEmail) {
        Instant now = Instant.now();
        ServiceJourney journey;

        if (!isBlank(input.resumeToken())) {
            journey = repository.findByResumeToken(input.resumeToken().trim())
                    .orElseThrow(() -> new InvalidResumeLinkException("Invalid or non-existent banking link"));
            if (journey.isTokenUsed() || journey.getStatus() == JourneyStatus.SUBMITTED || journey.getStatus() == JourneyStatus.APPROVED) {
                throw new IllegalArgumentException("This request has already been submitted under SRN " + journey.getSrnNumber());
            }
            if (journey.getStatus() == JourneyStatus.LINK_DISABLED
                    || (journey.getExpiresAt() != null && !now.isBefore(journey.getExpiresAt()))) {
                disableIfNeeded(journey, "AUTO_EXPIRED_DISABLED", "Submission blocked: link expired", "SYSTEM");
                repository.save(journey);
                throw new LinkExpiredException("This continuation link has expired and been disabled for security");
            }
        } else {
            journey = new ServiceJourney();
            journey.setCreatedAt(now);
            journey.setSrnNumber(generateSrn());
            journey.setResumeToken(UUID.randomUUID().toString());
        }

        journey.setServiceType(input.serviceType());
        journey.setUserName(trim(input.userName()));
        journey.setMobile(sensitiveDataUtil.maskMobile(trim(input.mobile())));
        journey.setCustomerId(trim(input.customerId()));
        journey.setCustomerEmail(normalizeEmail(customerEmail != null ? customerEmail : journey.getCustomerEmail()));
        applyPanAndFormData(journey, input.panNumber(), input.formData());

        JourneyStatus submitStatus = input.serviceType() == ServiceType.PERSONAL_LOAN
                ? JourneyStatus.UNDER_REVIEW : JourneyStatus.SUBMITTED;
        journey.setStatus(submitStatus);
        journey.setTokenUsed(true);
        journey.setUpdatedAt(now);
        journey.addEvent("SUBMITTED", "Journey submitted with status " + submitStatus, "CUSTOMER");
        return repository.save(journey);
    }

    public ServiceJourney trackBySrn(String srnNumber) {
        if (isBlank(srnNumber)) return null;
        return repository.findBySrnNumber(srnNumber.trim().toUpperCase(Locale.ROOT)).orElse(null);
    }

    public java.util.List<ServiceJourney> getMyJourneys(String customerEmail) {
        String email = normalizeEmail(customerEmail);
        if (email == null) return java.util.List.of();
        return repository.findByCustomerEmailIgnoreCaseOrderByUpdatedAtDesc(email);
    }

    private ServiceJourney resolveDraftJourney(DraftJourneyInput input) {
        if (!isBlank(input.existingSrn())) {
            return repository.findBySrnNumber(input.existingSrn().trim().toUpperCase(Locale.ROOT))
                    .orElseGet(ServiceJourney::new);
        }
        return new ServiceJourney();
    }

    private void applyPanAndFormData(ServiceJourney journey, String panNumber, Map<String, Object> rawFormData) {
        Map<String, Object> sanitized = new HashMap<>();
        String extractedPan = panNumber;
        if (rawFormData != null) {
            for (Map.Entry<String, Object> entry : rawFormData.entrySet()) {
                if (entry.getKey() == null) continue;
                if (PAN_KEYS.contains(entry.getKey().toLowerCase(Locale.ROOT))) {
                    if (isBlank(extractedPan) && entry.getValue() != null) {
                        extractedPan = String.valueOf(entry.getValue());
                    }
                    continue; // strip raw PAN from formData
                }
                sanitized.put(entry.getKey(), entry.getValue());
            }
        }
        journey.setFormData(sensitiveDataUtil.sanitize(sanitized));
        if (!isBlank(extractedPan)) {
            journey.setPanEncoded(panEncryptionUtil.encryptPan(extractedPan));
            journey.setPanMasked(panEncryptionUtil.maskPan(extractedPan));
        }
    }

    private void disableIfNeeded(ServiceJourney journey, String eventType, String description, String actor) {
        boolean alreadyLogged = journey.getEvents() != null
                && journey.getEvents().stream().anyMatch(e -> eventType.equals(e.getEventType()));
        journey.setStatus(JourneyStatus.LINK_DISABLED);
        journey.setUpdatedAt(Instant.now());
        if (!alreadyLogged) {
            journey.addEvent(eventType, description, actor);
        }
    }

    private ResumeJourneyPayload toResumePayload(ServiceJourney j, long remainingSeconds) {
        return new ResumeJourneyPayload(
                j.getSrnNumber(), j.getServiceType(), j.getStatus(),
                j.getUserName(), j.getMobile(), j.getCustomerId(),
                j.getPanMasked(), j.getFormData(), j.getExpiresAt(),
                remainingSeconds, j.isTokenUsed());
    }

    private String generateSrn() {
        String prefix = "SRN-" + Year.now().getValue() + "-";
        String srn;
        do {
            StringBuilder suffix = new StringBuilder(SRN_SUFFIX_LENGTH);
            for (int i = 0; i < SRN_SUFFIX_LENGTH; i++) {
                suffix.append(SRN_ALPHABET.charAt(random.nextInt(SRN_ALPHABET.length())));
            }
            srn = prefix + suffix;
        } while (repository.existsBySrnNumber(srn));
        return srn;
    }

    private String normalizeEmail(String email) {
        if (isBlank(email)) return null;
        return email.trim().toLowerCase(Locale.ROOT);
    }
    private String trim(String v) { return v == null ? null : v.trim(); }
    private boolean isBlank(String v) { return v == null || v.trim().isEmpty(); }
}
