package com.hdfc.xpressway.journey.model;

import com.hdfc.xpressway.insta.model.ServiceType;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "service_journeys")
public class ServiceJourney {

    @Id
    private String id;

    @Indexed(unique = true)
    private String srnNumber;

    private ServiceType serviceType;
    private String userName;
    private String mobile;
    private String customerId;
    private String customerEmail;
    private String panEncoded;
    private String panMasked;
    private Map<String, Object> formData = new HashMap<>();
    private JourneyStatus status;

    @Indexed(unique = true, sparse = true)
    private String resumeToken;

    private boolean tokenUsed = false;
    private Instant expiresAt;
    private Instant createdAt;
    private Instant updatedAt;
    private String adminRemarks;
    private List<JourneyEvent> events = new ArrayList<>();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSrnNumber() { return srnNumber; }
    public void setSrnNumber(String srnNumber) { this.srnNumber = srnNumber; }
    public ServiceType getServiceType() { return serviceType; }
    public void setServiceType(ServiceType serviceType) { this.serviceType = serviceType; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public String getPanEncoded() { return panEncoded; }
    public void setPanEncoded(String panEncoded) { this.panEncoded = panEncoded; }
    public String getPanMasked() { return panMasked; }
    public void setPanMasked(String panMasked) { this.panMasked = panMasked; }
    public Map<String, Object> getFormData() { return formData; }
    public void setFormData(Map<String, Object> formData) { this.formData = formData; }
    public JourneyStatus getStatus() { return status; }
    public void setStatus(JourneyStatus status) { this.status = status; }
    public String getResumeToken() { return resumeToken; }
    public void setResumeToken(String resumeToken) { this.resumeToken = resumeToken; }
    public boolean isTokenUsed() { return tokenUsed; }
    public void setTokenUsed(boolean tokenUsed) { this.tokenUsed = tokenUsed; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public String getAdminRemarks() { return adminRemarks; }
    public void setAdminRemarks(String adminRemarks) { this.adminRemarks = adminRemarks; }
    public List<JourneyEvent> getEvents() { return events; }
    public void setEvents(List<JourneyEvent> events) { this.events = events; }

    public void addEvent(String eventType, String description, String actor) {
        if (this.events == null) this.events = new ArrayList<>();
        this.events.add(new JourneyEvent(eventType, description, actor));
    }
}
