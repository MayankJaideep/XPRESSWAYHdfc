package com.hdfc.xpressway.loan.model;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "loan_applications")
public class LoanApplication {

    @Id
    private String id;
    private String fullName;
    private String panNumber; // stores masked PAN for backward compat; raw never persisted
    private String panEncoded;
    private String panMasked;
    private String mobile;
    private String email;
    private String customerEmail;
    private EmploymentType employmentType;
    private String companyName;
    private Double monthlyIncome;
    private Double loanAmount;
    private Integer tenureMonths;
    private Double emi;
    private LoanStatus status;
    private String adminRemarks;
    private JourneyMode journeyMode = JourneyMode.UNASSISTED;
    private String rmCode;
    private String assistedNotes;
    private Boolean callbackRequested = false;
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPanNumber() { return panNumber; }
    public void setPanNumber(String panNumber) { this.panNumber = panNumber; }
    public String getPanEncoded() { return panEncoded; }
    public void setPanEncoded(String panEncoded) { this.panEncoded = panEncoded; }
    public String getPanMasked() { return panMasked; }
    public void setPanMasked(String panMasked) { this.panMasked = panMasked; }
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
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
