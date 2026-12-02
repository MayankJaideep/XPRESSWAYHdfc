package com.hdfc.xpressway.loan.controller;

import com.hdfc.xpressway.loan.dto.LoanApplicationInput;
import com.hdfc.xpressway.loan.model.LoanApplication;
import com.hdfc.xpressway.loan.service.LoanService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;

@Controller
@Validated
public class LoanGraphQLController {

    private final LoanService loanService;

    public LoanGraphQLController(LoanService loanService) {
        this.loanService = loanService;
    }

    @QueryMapping
    public LoanApplication getApplication(@Argument String id) {
        return loanService.getApplication(id).orElse(null);
    }

    @QueryMapping
    public List<LoanApplication> allApplications() {
        return loanService.getAllApplications();
    }

    @MutationMapping
    public LoanApplication submitLoanApplication(@Argument @Valid LoanApplicationInput input) {
        return loanService.submitApplication(input);
    }

    @MutationMapping
    public LoanApplication saveAssistedDraft(@Argument @Valid LoanApplicationInput input) {
        return loanService.saveAssistedDraft(input);
    }

    @MutationMapping
    public Boolean requestCallback(@Argument String applicationId, @Argument String mobile, @Argument String rmCode) {
        return loanService.requestCallback(applicationId, mobile, rmCode);
    }
}
