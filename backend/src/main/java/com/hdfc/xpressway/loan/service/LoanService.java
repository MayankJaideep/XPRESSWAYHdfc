package com.hdfc.xpressway.loan.service;

import com.hdfc.xpressway.loan.dto.LoanApplicationInput;
import com.hdfc.xpressway.loan.model.LoanApplication;
import com.hdfc.xpressway.loan.model.LoanStatus;
import com.hdfc.xpressway.loan.repository.LoanApplicationRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoanService {

    public static final double ANNUAL_INTEREST_RATE = 10.5;
    private static final double MIN_PRE_APPROVED_INCOME = 25000.0;
    private static final double INCOME_MULTIPLIER_CAP = 20.0;

    private final LoanApplicationRepository repository;

    public LoanService(LoanApplicationRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public LoanApplication submitApplication(LoanApplicationInput input) {
        LoanApplication application = new LoanApplication();
        application.setFullName(input.fullName().trim());
        application.setPanNumber(normalizePan(input.panNumber()));
        application.setMobile(input.mobile().trim());
        application.setEmail(input.email().trim().toLowerCase(Locale.ROOT));
        application.setEmploymentType(input.employmentType());
        application.setCompanyName(input.companyName().trim());
        application.setMonthlyIncome(input.monthlyIncome());
        application.setLoanAmount(input.loanAmount());
        application.setTenureMonths(input.tenureMonths());
        application.setEmi(calculateMonthlyEmi(input.loanAmount(), input.tenureMonths()));
        application.setStatus(determineStatus(input.monthlyIncome(), input.loanAmount()));

        return repository.save(application);
    }

    @Transactional(readOnly = true)
    public Optional<LoanApplication> getApplication(String id) {
        return repository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<LoanApplication> getAllApplications() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Standard reducing-balance EMI formula at 10.5% p.a.:
     * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
     */
    public double calculateMonthlyEmi(double principal, int tenureMonths) {
        double monthlyRate = ANNUAL_INTEREST_RATE / 12.0 / 100.0;
        double factor = Math.pow(1.0 + monthlyRate, tenureMonths);
        double rawEmi = (principal * monthlyRate * factor) / (factor - 1.0);
        return BigDecimal.valueOf(rawEmi)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }

    public LoanStatus determineStatus(double monthlyIncome, double loanAmount) {
        if (monthlyIncome >= MIN_PRE_APPROVED_INCOME
                && loanAmount <= monthlyIncome * INCOME_MULTIPLIER_CAP) {
            return LoanStatus.PRE_APPROVED;
        }
        return LoanStatus.UNDER_REVIEW;
    }

    public String normalizePan(String panNumber) {
        return panNumber.trim().toUpperCase(Locale.ROOT);
    }
}
