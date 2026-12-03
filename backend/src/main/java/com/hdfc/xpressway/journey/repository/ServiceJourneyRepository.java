package com.hdfc.xpressway.journey.repository;

import com.hdfc.xpressway.insta.model.ServiceType;
import com.hdfc.xpressway.journey.model.JourneyStatus;
import com.hdfc.xpressway.journey.model.ServiceJourney;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ServiceJourneyRepository extends MongoRepository<ServiceJourney, String> {
    Optional<ServiceJourney> findByResumeToken(String resumeToken);
    Optional<ServiceJourney> findBySrnNumber(String srnNumber);
    boolean existsBySrnNumber(String srnNumber);
    List<ServiceJourney> findByStatusInAndExpiresAtBefore(Collection<JourneyStatus> statuses, Instant now);
    List<ServiceJourney> findByServiceTypeAndStatusOrderByUpdatedAtDesc(ServiceType serviceType, JourneyStatus status);
    List<ServiceJourney> findByServiceTypeOrderByUpdatedAtDesc(ServiceType serviceType);
    List<ServiceJourney> findByStatusOrderByUpdatedAtDesc(JourneyStatus status);
    List<ServiceJourney> findAllByOrderByUpdatedAtDesc();
    List<ServiceJourney> findByCustomerEmailIgnoreCaseOrderByUpdatedAtDesc(String customerEmail);
}
