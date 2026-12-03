package com.hdfc.xpressway.insta.repository;

import com.hdfc.xpressway.insta.model.ServiceRequest;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ServiceRequestRepository extends MongoRepository<ServiceRequest, String> {
    List<ServiceRequest> findAllByOrderByCreatedAtDesc();
    List<ServiceRequest> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String customerEmail);
    Optional<ServiceRequest> findByReferenceNumber(String referenceNumber);
    boolean existsByReferenceNumber(String referenceNumber);
}
