package com.hdfc.xpressway.loan.service;

import com.hdfc.xpressway.loan.dto.LoanApplicationInput;
import com.hdfc.xpressway.loan.model.JourneyMode;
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
        LoanApplication application = resolveApplicationForSubmit(input);
        JourneyMode mode = input.journeyMode() == null ? JourneyMode.UNASSISTED : input.journeyMode();
        String rmCode = normalizeRmCode(input.rmCode());
        validateAssistedMode(mode, rmCode);

        applyInput(application, input, mode, rmCode);
        application.setEmi(calculateMonthlyEmi(input.loanAmount(), input.tenureMonths()));

        boolean preApproved = isPreApproved(input.monthlyIncome(), input.loanAmount());
        if (preApproved) {
            application.setStatus(LoanStatus.PRE_APPROVED);
        } else if (mode == JourneyMode.ASSISTED) {
            application.setStatus(LoanStatus.ASSISTED_REVIEW);
        } else {
            application.setStatus(LoanStatus.UNDER_REVIEW);
        }

        return repository.save(application);
    }

    @Transactional
    public LoanApplication saveAssistedDraft(LoanApplicationInput input) {
        JourneyMode mode = input.journeyMode() == null ? JourneyMode.ASSISTED : input.journeyMode();
        String rmCode = normalizeRmCode(input.rmCode());
        if (mode != JourneyMode.ASSISTED) {
            throw new IllegalArgumentException("Draft save is only available in ASSISTED mode");
        }
        validateAssistedMode(mode, rmCode);

        LoanApplication application = resolveApplicationForDraft(input);
        applyInput(application, input, mode, rmCode);
        application.setEmi(calculateMonthlyEmi(input.loanAmount(), input.tenureMonths()));
        application.setStatus(LoanStatus.DRAFT_ASSISTED);
        return repository.save(application);
    }

    @Transactional
    public boolean requestCallback(String applicationId, String mobile, String rmCode) {
        String normalizedMobile = mobile == null ? "" : mobile.trim();
        if (!normalizedMobile.matches("^[6-9]\\d{9}$")) {
            throw new IllegalArgumentException("Mobile number must be a valid 10-digit Indian number");
        }
        String normalizedRm = normalizeRmCode(rmCode);
        if (applicationId != null && !applicationId.isBlank()) {
            LoanApplication application = repository.findById(applicationId)
                    .orElseThrow(() -> new IllegalArgumentException("Application not found for callback request"));
            application.setCallbackRequested(true);
            if (normalizedRm != null) {
                application.setRmCode(normalizedRm);
                application.setJourneyMode(JourneyMode.ASSISTED);
            }
            repository.save(application);
        }
        return true;
    }

    @Transactional(readOnly = true)
    public Optional<LoanApplication> getApplication(String id) {
        return repository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<LoanApplication> getAllApplications() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public double calculateMonthlyEmi(double principal, int tenureMonths) {
        double monthlyRate = ANNUAL_INTEREST_RATE / 12.0 / 100.0;
        double factor = Math.pow(1.0 + monthlyRate, tenureMonths);
        double rawEmi = (principal * monthlyRate * factor) / (factor - 1.0);
        return BigDecimal.valueOf(rawEmi).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    public LoanStatus determineStatus(double monthlyIncome, double loanAmount) {
        return isPreApproved(monthlyIncome, loanAmount) ? LoanStatus.PRE_APPROVED : LoanStatus.UNDER_REVIEW;
    }

    public String normalizePan(String panNumber) {
        return panNumber.trim().toUpperCase(Locale.ROOT);
    }

    private boolean isPreApproved(double monthlyIncome, double loanAmount) {
        return monthlyIncome >= MIN_PRE_APPROVED_INCOME && loanAmount <= monthlyIncome * INCOME_MULTIPLIER_CAP;
    }

    private void applyInput(LoanApplication application, LoanApplicationInput input, JourneyMode mode, String rmCode) {
        application.setFullName(input.fullName().trim());
        application.setPanNumber(normalizePan(input.panNumber()));
        application.setMobile(input.mobile().trim());
        application.setEmail(input.email().trim().toLowerCase(Locale.ROOT));
        application.setEmploymentType(input.employmentType());
        application.setCompanyName(input.companyName().trim());
        application.setMonthlyIncome(input.monthlyIncome());
        application.setLoanAmount(input.loanAmount());
        application.setTenureMonths(input.tenureMonths());
        application.setJourneyMode(mode);
        application.setRmCode(mode == JourneyMode.ASSISTED ? rmCode : null);
        application.setAssistedNotes(normalizeNotes(input.assistedNotes()));
        application.setCallbackRequested(Boolean.TRUE.equals(input.callbackRequested()) || Boolean.TRUE.equals(application.getCallbackRequested()));
    }

    private LoanApplication resolveApplicationForSubmit(LoanApplicationInput input) {
        if (input.id() != null && !input.id().isBlank()) {
            LoanApplication existing = repository.findById(input.id())
                    .orElseThrow(() -> new IllegalArgumentException("Application not found for resume submission"));
            if (existing.getStatus() != LoanStatus.DRAFT_ASSISTED) {
                throw new IllegalArgumentException("Only DRAFT_ASSISTED applications can be resumed for submission");
            }
            return existing;
        }
        return new LoanApplication();
    }

    private LoanApplication resolveApplicationForDraft(LoanApplicationInput input) {
        if (input.id() != null && !input.id().isBlank()) {
            return repository.findById(input.id()).orElseGet(LoanApplication::new);
        }
        return new LoanApplication();
    }

    private void validateAssistedMode(JourneyMode mode, String rmCode) {
        if (mode == JourneyMode.ASSISTED && (rmCode == null || rmCode.isBlank())) {
            throw new IllegalArgumentException("RM code is required for ASSISTED journey");
        }
    }

    private String normalizeRmCode(String rmCode) {
        if (rmCode == null) return null;
        String trimmed = rmCode.trim().toUpperCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizeNotes(String notes) {
        if (notes == null) return null;
        String trimmed = notes.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
