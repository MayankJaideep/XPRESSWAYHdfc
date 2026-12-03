package com.hdfc.xpressway.journey.service;

import com.hdfc.xpressway.journey.dto.ResumeLinkPayload;
import com.hdfc.xpressway.journey.model.JourneyStatus;
import com.hdfc.xpressway.journey.model.ServiceJourney;
import com.hdfc.xpressway.journey.repository.ServiceJourneyRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class AdminJourneyService {

    private final ServiceJourneyRepository repository;

    @Value("${app.journey.link-expiry-minutes:5}")
    private long expiryMinutes;

    @Value("${app.journey.resume-base-url:http://localhost:3000/resume/}")
    private String resumeBaseUrl;

    public AdminJourneyService(ServiceJourneyRepository repository) {
        this.repository = repository;
    }

    public List<ServiceJourney> allJourneys(com.hdfc.xpressway.insta.model.ServiceType serviceType, JourneyStatus status) {
        if (serviceType != null && status != null) {
            return repository.findByServiceTypeAndStatusOrderByUpdatedAtDesc(serviceType, status);
        }
        if (serviceType != null) {
            return repository.findByServiceTypeOrderByUpdatedAtDesc(serviceType);
        }
        if (status != null) {
            return repository.findByStatusOrderByUpdatedAtDesc(status);
        }
        return repository.findAllByOrderByUpdatedAtDesc();
    }

    public ServiceJourney getById(String id) {
        return repository.findById(id).orElse(null);
    }

    public ServiceJourney adminDisableLink(String id, String reason) {
        ServiceJourney journey = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Journey not found: " + id));
        journey.setStatus(JourneyStatus.LINK_DISABLED);
        journey.setUpdatedAt(Instant.now());
        journey.addEvent("ADMIN_DISABLED_LINK",
                isBlank(reason) ? "Continuation link manually disabled by admin" : reason.trim(),
                "ADMIN");
        return repository.save(journey);
    }

    public ResumeLinkPayload adminRegenerateLink(String id) {
        ServiceJourney journey = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Journey not found: " + id));
        Instant now = Instant.now();
        String token = UUID.randomUUID().toString();
        journey.setResumeToken(token);
        journey.setTokenUsed(false);
        journey.setExpiresAt(now.plus(expiryMinutes, ChronoUnit.MINUTES));
        journey.setStatus(JourneyStatus.LINK_ACTIVE);
        journey.setUpdatedAt(now);
        journey.addEvent("ADMIN_REGENERATED_LINK", "Admin regenerated continuation link", "ADMIN");
        ServiceJourney saved = repository.save(journey);
        String url = resumeBaseUrl.endsWith("/") ? resumeBaseUrl + saved.getResumeToken() : resumeBaseUrl + "/" + saved.getResumeToken();
        return new ResumeLinkPayload(saved.getSrnNumber(), saved.getResumeToken(), url, saved.getExpiresAt());
    }

    public ServiceJourney adminUpdateJourneyStatus(String id, JourneyStatus status, String remarks) {
        if (status != JourneyStatus.APPROVED && status != JourneyStatus.REJECTED) {
            throw new IllegalArgumentException("Admin can only approve or reject submitted journeys");
        }
        ServiceJourney journey = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Journey not found: " + id));
        if (journey.getStatus() != JourneyStatus.SUBMITTED && journey.getStatus() != JourneyStatus.UNDER_REVIEW) {
            throw new IllegalArgumentException("Only SUBMITTED or UNDER_REVIEW journeys can be reviewed");
        }
        journey.setStatus(status);
        journey.setAdminRemarks(isBlank(remarks) ? null : remarks.trim());
        journey.setUpdatedAt(Instant.now());
        journey.addEvent(status == JourneyStatus.APPROVED ? "ADMIN_APPROVED" : "ADMIN_REJECTED",
                isBlank(remarks) ? "Journey " + status.name().toLowerCase() + " by admin" : remarks.trim(),
                "ADMIN");
        return repository.save(journey);
    }

    private boolean isBlank(String v) { return v == null || v.trim().isEmpty(); }
}
