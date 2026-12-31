package com.hdfc.xpressway.ai.controller;

import com.hdfc.xpressway.admin.config.AdminGraphQlHeaderInterceptor;
import com.hdfc.xpressway.admin.service.AdminAuthService;
import com.hdfc.xpressway.ai.dto.AiReviewSuggestion;
import com.hdfc.xpressway.ai.service.AiReviewService;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.ContextValue;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

@Controller
public class AiReviewGraphQLController {

    private final AiReviewService aiReviewService;
    private final AdminAuthService adminAuthService;

    public AiReviewGraphQLController(AiReviewService aiReviewService, AdminAuthService adminAuthService) {
        this.aiReviewService = aiReviewService;
        this.adminAuthService = adminAuthService;
    }

    @QueryMapping
    public AiReviewSuggestion generateLoanReviewSuggestion(
            @Argument String id,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false)
            String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return aiReviewService.suggestForLoan(id);
    }

    @QueryMapping
    public AiReviewSuggestion generateServiceRequestSuggestion(
            @Argument String id,
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false)
            String adminToken) {
        adminAuthService.requireAdmin(adminToken);
        return aiReviewService.suggestForServiceRequest(id);
    }
}
