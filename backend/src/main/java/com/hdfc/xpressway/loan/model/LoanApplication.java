package com.hdfc.xpressway.loan.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "loan_applications")
public class LoanApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, length = 10)
    private String panNumber;

    @Column(nullable = false, length = 10)
    private String mobile;

    @Column(nullable = false)
    private String email;

    @Column(length = 200)
    private String customerEmail;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EmploymentType employmentType;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private Double monthlyIncome;

    @Column(nullable = false)
    private Double loanAmount;

    @Column(nullable = false)
    private Integer tenureMonths;

    @Column(nullable = false)
    private Double emi;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private LoanStatus status;

    @Column(length = 500)
    private String adminRemarks;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JourneyMode journeyMode = JourneyMode.UNASSISTED;

    @Column(length = 20)
    private String rmCode;

    @Column(length = 300)
    private String assistedNotes;

    @Column(nullable = false)
    private Boolean callbackRequested = false;

    @Column(nullable = false, updatable = false)
    private String createdAt;

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now().toString();
        }
        if (this.callbackRequested == null) {
            this.callbackRequested = false;
        }
        if (this.journeyMode == null) {
            this.journeyMode = JourneyMode.UNASSISTED;
        }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPanNumber() { return panNumber; }
    public void setPanNumber(String panNumber) { this.panNumber = panNumber; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public EmploymentType getEmploymentType() { return employmentType; }
    public void setEmploymentType(EmploymentType employmentType) { this.employmentType = employmentType; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public Double getMonthlyIncome() { return monthlyIncome; }
    public void setMonthlyIncome(Double monthlyIncome) { this.monthlyIncome = monthlyIncome; }
    public Double getLoanAmount() { return loanAmount; }
    public void setLoanAmount(Double loanAmount) { this.loanAmount = loanAmount; }
    public Integer getTenureMonths() { return tenureMonths; }
    public void setTenureMonths(Integer tenureMonths) { this.tenureMonths = tenureMonths; }
    public Double getEmi() { return emi; }
    public void setEmi(Double emi) { this.emi = emi; }
    public LoanStatus getStatus() { return status; }
    public void setStatus(LoanStatus status) { this.status = status; }
    public String getAdminRemarks() { return adminRemarks; }
    public void setAdminRemarks(String adminRemarks) { this.adminRemarks = adminRemarks; }
    public JourneyMode getJourneyMode() { return journeyMode; }
    public void setJourneyMode(JourneyMode journeyMode) { this.journeyMode = journeyMode; }
    public String getRmCode() { return rmCode; }
    public void setRmCode(String rmCode) { this.rmCode = rmCode; }
    public String getAssistedNotes() { return assistedNotes; }
    public void setAssistedNotes(String assistedNotes) { this.assistedNotes = assistedNotes; }
    public Boolean getCallbackRequested() { return callbackRequested; }
    public void setCallbackRequested(Boolean callbackRequested) { this.callbackRequested = callbackRequested; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
