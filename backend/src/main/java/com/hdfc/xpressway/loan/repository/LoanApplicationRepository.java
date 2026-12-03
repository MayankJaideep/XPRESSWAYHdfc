package com.hdfc.xpressway.loan.repository;

import com.hdfc.xpressway.loan.model.LoanApplication;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanApplicationRepository extends JpaRepository<LoanApplication, String> {
    List<LoanApplication> findAllByOrderByCreatedAtDesc();

    List<LoanApplication> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String customerEmail);
}
