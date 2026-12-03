package com.hdfc.xpressway.loan.controller;

import com.hdfc.xpressway.admin.config.AdminGraphQlHeaderInterceptor;
import com.hdfc.xpressway.admin.service.AdminAuthService;
import com.hdfc.xpressway.customer.config.CustomerGraphQlHeaderInterceptor;
import com.hdfc.xpressway.customer.service.CustomerAuthService;
import com.hdfc.xpressway.loan.dto.LoanApplicationInput;
import com.hdfc.xpressway.loan.model.LoanApplication;
import com.hdfc.xpressway.loan.model.LoanStatus;
import com.hdfc.xpressway.loan.service.LoanService;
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
public class LoanGraphQLController {

    private final LoanService loanService;
    private final AdminAuthService adminAuthService;
    private final CustomerAuthService customerAuthService;

    public LoanGraphQLController(
            LoanService loanService,
            AdminAuthService adminAuthService,
            CustomerAuthService customerAuthService) {
        this.loanService = loanService;
        this.adminAuthService = adminAuthService;
        this.customerAuthService = customerAuthService;
    }

    @QueryMapping
    public LoanApplication getApplication(@Argument String id) {
        return loanService.getApplication(id).orElse(null);
    }

    @QueryMapping
    public List<LoanApplication> allApplications() {
        return loanService.getAllApplications();
    }

    @QueryMapping
    public List<LoanApplication> myLoanApplications(
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false)
            String customerToken) {
        return loanService.getApplicationsByCustomer(
                customerAuthService.requireEmail(customerToken));
    }

    @MutationMapping
    public LoanApplication submitLoanApplication(
            @Argument @Valid LoanApplicationInput input,
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false)
            String customerToken) {
        String customerEmail = customerAuthService.resolveOptionalEmail(customerToken).orElse(null);
        return loanService.submitApplication(input, customerEmail);
    }

    @MutationMapping
    public LoanApplication saveAssistedDraft(
            @Argument @Valid LoanApplicationInput input,
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false)
            String customerToken) {
        String customerEmail = customerAuthService.resolveOptionalEmail(customerToken).orElse(null);
        return loanService.saveAssistedDraft(input, customerEmail);
    }

    @MutationMapping
    public LoanApplication updateLoanStatus(
            @Argument String id,
            @Argument LoanStatus status,
            @Argument String remarks,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false)
            String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return loanService.updateLoanStatus(id, status, remarks);
    }

    @MutationMapping
    public Boolean requestCallback(@Argument String applicationId, @Argument String mobile, @Argument String rmCode) {
        return loanService.requestCallback(applicationId, mobile, rmCode);
    }
}
