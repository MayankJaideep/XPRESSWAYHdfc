package com.hdfc.xpressway.loan.service;

import com.hdfc.xpressway.journey.util.PanEncryptionUtil;
import com.hdfc.xpressway.journey.util.SensitiveDataUtil;
import com.hdfc.xpressway.loan.dto.LoanApplicationInput;
import com.hdfc.xpressway.loan.model.JourneyMode;
import com.hdfc.xpressway.loan.model.LoanApplication;
import com.hdfc.xpressway.loan.model.LoanStatus;
import com.hdfc.xpressway.loan.repository.LoanApplicationRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class LoanService {

    public static final double ANNUAL_INTEREST_RATE = 10.5;

    private final LoanApplicationRepository repository;
    private final PanEncryptionUtil panEncryptionUtil;
    private final SensitiveDataUtil sensitiveDataUtil;

    public LoanService(LoanApplicationRepository repository, PanEncryptionUtil panEncryptionUtil,
                       SensitiveDataUtil sensitiveDataUtil) {
        this.repository = repository;
        this.panEncryptionUtil = panEncryptionUtil;
        this.sensitiveDataUtil = sensitiveDataUtil;
    }

    public LoanApplication submitApplication(LoanApplicationInput input) { return submitApplication(input, null); }

    public LoanApplication submitApplication(LoanApplicationInput input, String customerEmail) {
        LoanApplication application = resolveApplicationForSubmit(input);
        JourneyMode mode = input.journeyMode() == null ? JourneyMode.UNASSISTED : input.journeyMode();
        String rmCode = normalizeRmCode(input.rmCode());
        validateAssistedMode(mode, rmCode);

        applyInput(application, input, mode, rmCode);
        String normalizedCustomerEmail = normalizeCustomerEmail(customerEmail);
        if (normalizedCustomerEmail != null) application.setCustomerEmail(normalizedCustomerEmail);
        application.setEmi(calculateMonthlyEmi(input.loanAmount(), input.tenureMonths()));
        application.setStatus(LoanStatus.UNDER_REVIEW);
        if (application.getCreatedAt() == null) application.setCreatedAt(Instant.now());
        return repository.save(application);
    }

    public LoanApplication updateLoanStatus(String id, LoanStatus status, String remarks) {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("Application id is required");
        if (status == null) throw new IllegalArgumentException("Status is required");
        if (status != LoanStatus.APPROVED && status != LoanStatus.REJECTED && status != LoanStatus.UNDER_REVIEW) {
            throw new IllegalArgumentException("Admin can only approve, reject, or keep loan applications under review");
        }
        LoanApplication application = repository.findById(id.trim())
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found: " + id));
        if (application.getStatus() == LoanStatus.DRAFT_ASSISTED) {
            throw new IllegalArgumentException("Draft applications cannot be reviewed until submitted");
        }
        if (status == LoanStatus.REJECTED && (remarks == null || remarks.trim().isEmpty())) {
            throw new IllegalArgumentException("Remarks are required when rejecting a loan application");
        }
        application.setStatus(status);
        application.setAdminRemarks(normalizeNotes(remarks));
        return repository.save(application);
    }

    public LoanApplication saveAssistedDraft(LoanApplicationInput input) { return saveAssistedDraft(input, null); }

    public LoanApplication saveAssistedDraft(LoanApplicationInput input, String customerEmail) {
        JourneyMode mode = input.journeyMode() == null ? JourneyMode.ASSISTED : input.journeyMode();
        String rmCode = normalizeRmCode(input.rmCode());
        if (mode != JourneyMode.ASSISTED) throw new IllegalArgumentException("Draft save is only available in ASSISTED mode");
        validateAssistedMode(mode, rmCode);

        LoanApplication application = resolveApplicationForDraft(input);
        applyInput(application, input, mode, rmCode);
        String normalizedCustomerEmail = normalizeCustomerEmail(customerEmail);
        if (normalizedCustomerEmail != null) application.setCustomerEmail(normalizedCustomerEmail);
        application.setEmi(calculateMonthlyEmi(input.loanAmount(), input.tenureMonths()));
        application.setStatus(LoanStatus.DRAFT_ASSISTED);
        if (application.getCreatedAt() == null) application.setCreatedAt(Instant.now());
        return repository.save(application);
    }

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
            if (normalizedRm != null) { application.setRmCode(normalizedRm); application.setJourneyMode(JourneyMode.ASSISTED); }
            repository.save(application);
        }
        return true;
    }

    public Optional<LoanApplication> getApplication(String id) { return repository.findById(id); }
    public List<LoanApplication> getAllApplications() { return repository.findAllByOrderByCreatedAtDesc(); }
    public List<LoanApplication> getApplicationsByCustomer(String customerEmail) {
        String email = normalizeCustomerEmail(customerEmail);
        if (email == null) return List.of();
        return repository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    public double calculateMonthlyEmi(double principal, int tenureMonths) {
        double monthlyRate = ANNUAL_INTEREST_RATE / 12.0 / 100.0;
        double factor = Math.pow(1.0 + monthlyRate, tenureMonths);
        double rawEmi = (principal * monthlyRate * factor) / (factor - 1.0);
        return BigDecimal.valueOf(rawEmi).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    private void applyInput(LoanApplication application, LoanApplicationInput input, JourneyMode mode, String rmCode) {
        application.setFullName(input.fullName().trim());
        String normalizedPan = panEncryptionUtil.normalize(input.panNumber());
        application.setPanEncoded(panEncryptionUtil.encryptPan(normalizedPan));
        application.setPanMasked(panEncryptionUtil.maskPan(normalizedPan));
        application.setPanNumber(application.getPanMasked()); // never store raw PAN
        application.setMobile(sensitiveDataUtil.maskMobile(input.mobile().trim()));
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

    private String normalizeCustomerEmail(String customerEmail) {
        if (customerEmail == null) return null;
        String trimmed = customerEmail.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }
}
