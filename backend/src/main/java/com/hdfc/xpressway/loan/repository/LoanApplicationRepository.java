package com.hdfc.xpressway.loan.repository;

import com.hdfc.xpressway.loan.model.LoanApplication;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface LoanApplicationRepository extends MongoRepository<LoanApplication, String> {
    List<LoanApplication> findAllByOrderByCreatedAtDesc();
    List<LoanApplication> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String customerEmail);
}
