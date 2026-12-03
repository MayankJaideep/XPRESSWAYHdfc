package com.hdfc.xpressway.insta.controller;

import com.hdfc.xpressway.admin.config.AdminGraphQlHeaderInterceptor;
import com.hdfc.xpressway.admin.service.AdminAuthService;
import com.hdfc.xpressway.customer.config.CustomerGraphQlHeaderInterceptor;
import com.hdfc.xpressway.customer.service.CustomerAuthService;
import com.hdfc.xpressway.insta.dto.ServiceRequestInput;
import com.hdfc.xpressway.insta.model.RequestStatus;
import com.hdfc.xpressway.insta.model.ServiceRequest;
import com.hdfc.xpressway.insta.model.ServiceType;
import com.hdfc.xpressway.insta.service.ServiceRequestService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.ContextValue;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;

@Controller
@Validated
public class ServiceRequestGraphQLController {

    private final ServiceRequestService serviceRequestService;
    private final AdminAuthService adminAuthService;
    private final CustomerAuthService customerAuthService;

    public ServiceRequestGraphQLController(
            ServiceRequestService serviceRequestService,
            AdminAuthService adminAuthService,
            CustomerAuthService customerAuthService) {
        this.serviceRequestService = serviceRequestService;
        this.adminAuthService = adminAuthService;
        this.customerAuthService = customerAuthService;
    }

    @MutationMapping
    public ServiceRequest submitServiceRequest(
            @Argument @Valid ServiceRequestInput input,
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false)
            String customerToken) {
        String customerEmail = customerAuthService.resolveOptionalEmail(customerToken).orElse(null);
        return serviceRequestService.submit(input, customerEmail);
    }

    @QueryMapping
    public ServiceRequest trackServiceRequest(@Argument String referenceNumber) {
        return serviceRequestService.track(referenceNumber).orElse(null);
    }

    @QueryMapping
    public List<ServiceRequest> myServiceRequests(
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false)
            String customerToken) {
        return serviceRequestService.getByCustomer(
                customerAuthService.requireEmail(customerToken));
    }

    @QueryMapping
    public List<ServiceRequest> allServiceRequests(
            @Argument ServiceType serviceType,
            @Argument RequestStatus status,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false)
            String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return serviceRequestService.getAll(serviceType, status);
    }

    @MutationMapping
    public ServiceRequest updateServiceRequestStatus(
            @Argument String id,
            @Argument RequestStatus status,
            @Argument String remarks,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false)
            String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return serviceRequestService.updateStatus(id, status, remarks);
    }
}
