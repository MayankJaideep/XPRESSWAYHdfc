package com.hdfc.xpressway.journey.service;

import com.hdfc.xpressway.journey.model.JourneyStatus;
import com.hdfc.xpressway.journey.model.ServiceJourney;
import com.hdfc.xpressway.journey.repository.ServiceJourneyRepository;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class JourneyExpiryScheduler {

    private static final Logger log = LoggerFactory.getLogger(JourneyExpiryScheduler.class);
    private final ServiceJourneyRepository repository;

    public JourneyExpiryScheduler(ServiceJourneyRepository repository) {
        this.repository = repository;
    }

    @Scheduled(fixedRate = 15000)
    public void disableExpiredJourneys() {
        Instant now = Instant.now();
        List<ServiceJourney> expired = repository.findByStatusInAndExpiresAtBefore(
                List.of(JourneyStatus.LINK_ACTIVE, JourneyStatus.LINK_OPENED), now);
        if (expired.isEmpty()) return;

        for (ServiceJourney journey : expired) {
            journey.setStatus(JourneyStatus.LINK_DISABLED);
            journey.setUpdatedAt(now);
            boolean alreadyLogged = journey.getEvents() != null && journey.getEvents().stream()
                    .anyMatch(e -> "AUTO_EXPIRED_DISABLED".equals(e.getEventType()));
            if (!alreadyLogged) {
                journey.addEvent("AUTO_EXPIRED_DISABLED",
                        "Link automatically disabled after exceeding allowed time window",
                        "SYSTEM_SCHEDULER");
            }
            repository.save(journey);
            log.info("Auto-disabled expired journey SRN={} id={}", journey.getSrnNumber(), journey.getId());
        }
    }
}
