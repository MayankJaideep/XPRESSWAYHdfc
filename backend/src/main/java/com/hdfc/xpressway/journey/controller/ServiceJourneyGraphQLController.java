package com.hdfc.xpressway.journey.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hdfc.xpressway.admin.config.AdminGraphQlHeaderInterceptor;
import com.hdfc.xpressway.admin.service.AdminAuthService;
import com.hdfc.xpressway.customer.config.CustomerGraphQlHeaderInterceptor;
import com.hdfc.xpressway.customer.service.CustomerAuthService;
import com.hdfc.xpressway.insta.model.ServiceType;
import com.hdfc.xpressway.journey.dto.DraftJourneyInput;
import com.hdfc.xpressway.journey.dto.ResumeJourneyPayload;
import com.hdfc.xpressway.journey.dto.ResumeLinkPayload;
import com.hdfc.xpressway.journey.dto.SubmitJourneyInput;
import com.hdfc.xpressway.journey.model.JourneyStatus;
import com.hdfc.xpressway.journey.model.ServiceJourney;
import com.hdfc.xpressway.journey.service.AdminJourneyService;
import com.hdfc.xpressway.journey.service.ServiceJourneyService;
import java.util.List;
import java.util.Map;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.ContextValue;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.stereotype.Controller;

@Controller
public class ServiceJourneyGraphQLController {

    private final ServiceJourneyService journeyService;
    private final AdminJourneyService adminJourneyService;
    private final AdminAuthService adminAuthService;
    private final CustomerAuthService customerAuthService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ServiceJourneyGraphQLController(ServiceJourneyService journeyService, AdminJourneyService adminJourneyService,
                                          AdminAuthService adminAuthService, CustomerAuthService customerAuthService) {
        this.journeyService = journeyService;
        this.adminJourneyService = adminJourneyService;
        this.adminAuthService = adminAuthService;
        this.customerAuthService = customerAuthService;
    }

    @MutationMapping
    public ResumeLinkPayload saveDraftJourney(
            @Argument Map<String, Object> input,
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false) String customerToken) {
        String customerEmail = customerAuthService.requireEmail(customerToken);
        DraftJourneyInput dto = toDraftInput(input);
        return journeyService.saveDraftAndGenerateLink(dto, customerEmail);
    }

    @QueryMapping
    public ResumeJourneyPayload accessResumeLink(@Argument String token) {
        return journeyService.accessResumeLink(token);
    }

    @MutationMapping
    public ServiceJourney submitJourney(
            @Argument Map<String, Object> input,
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false) String customerToken) {
        String customerEmail = customerAuthService.requireEmail(customerToken);
        SubmitJourneyInput dto = toSubmitInput(input);
        return journeyService.submitJourney(dto, customerEmail);
    }

    @QueryMapping
    public ServiceJourney trackJourneyBySrn(@Argument String srnNumber) {
        return journeyService.trackBySrn(srnNumber);
    }

    @QueryMapping
    public List<ServiceJourney> myServiceJourneys(
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false) String customerToken) {
        String email = customerAuthService.requireEmail(customerToken);
        return journeyService.getMyJourneys(email);
    }

    @QueryMapping
    public List<ServiceJourney> allServiceJourneys(
            @Argument ServiceType serviceType,
            @Argument JourneyStatus status,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false) String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return adminJourneyService.allJourneys(serviceType, status);
    }

    @QueryMapping
    public ServiceJourney serviceJourneyById(
            @Argument String id,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false) String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return adminJourneyService.getById(id);
    }

    @MutationMapping
    public ServiceJourney adminDisableJourneyLink(
            @Argument String id,
            @Argument String reason,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false) String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return adminJourneyService.adminDisableLink(id, reason);
    }

    @MutationMapping
    public ResumeLinkPayload adminRegenerateJourneyLink(
            @Argument String id,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false) String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return adminJourneyService.adminRegenerateLink(id);
    }

    @MutationMapping
    public ServiceJourney adminReviewJourney(
            @Argument String id,
            @Argument JourneyStatus status,
            @Argument String remarks,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false) String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return adminJourneyService.adminUpdateJourneyStatus(id, status, remarks);
    }

    // Map formData Map -> JSON string for GraphQL
    @SchemaMapping(typeName = "ServiceJourney", field = "formDataJson")
    public String formDataJson(ServiceJourney journey) {
        return toJson(journey.getFormData());
    }

    @SchemaMapping(typeName = "ResumeJourneyPayload", field = "formDataJson")
    public String resumeFormDataJson(ResumeJourneyPayload payload) {
        return toJson(payload.formData());
    }

    private DraftJourneyInput toDraftInput(Map<String, Object> input) {
        return new DraftJourneyInput(
                parseServiceType(input.get("serviceType")),
                str(input.get("userName")),
                str(input.get("mobile")),
                str(input.get("customerId")),
                str(input.get("panNumber")),
                parseFormData(input.get("formDataJson")),
                str(input.get("existingSrn"))
        );
    }

    private SubmitJourneyInput toSubmitInput(Map<String, Object> input) {
        return new SubmitJourneyInput(
                str(input.get("resumeToken")),
                parseServiceType(input.get("serviceType")),
                str(input.get("userName")),
                str(input.get("mobile")),
                str(input.get("customerId")),
                str(input.get("panNumber")),
                parseFormData(input.get("formDataJson"))
        );
    }

    private ServiceType parseServiceType(Object v) {
        if (v == null) throw new IllegalArgumentException("serviceType is required");
        return ServiceType.valueOf(String.valueOf(v));
    }

    private String str(Object v) { return v == null ? null : String.valueOf(v); }

    private Map<String, Object> parseFormData(Object v) {
        if (v == null) return Map.of();
        if (v instanceof Map<?, ?> m) {
            @SuppressWarnings("unchecked") Map<String, Object> cast = (Map<String, Object>) m;
            return cast;
        }
        try {
            return objectMapper.readValue(String.valueOf(v), new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid formDataJson");
        }
    }

    private String toJson(Map<String, Object> map) {
        if (map == null) return "{}";
        try { return objectMapper.writeValueAsString(map); }
        catch (Exception e) { return "{}"; }
    }
}
