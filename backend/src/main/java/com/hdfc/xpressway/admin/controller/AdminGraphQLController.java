package com.hdfc.xpressway.admin.controller;

import com.hdfc.xpressway.admin.config.AdminGraphQlHeaderInterceptor;
import com.hdfc.xpressway.admin.dto.AdminAuthPayload;
import com.hdfc.xpressway.admin.service.AdminAuthService;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.ContextValue;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

@Controller
public class AdminGraphQLController {

    private final AdminAuthService adminAuthService;

    public AdminGraphQLController(AdminAuthService adminAuthService) {
        this.adminAuthService = adminAuthService;
    }

    @MutationMapping
    public AdminAuthPayload adminLogin(
            @Argument String email,
            @Argument String password) {
        return adminAuthService.login(email, password);
    }

    @QueryMapping
    public boolean verifyAdminSession(
            @ContextValue(name = AdminGraphQlHeaderInterceptor.ADMIN_TOKEN_CONTEXT_KEY, required = false)
            String adminToken) {
        return adminAuthService.isValidAdminToken(adminToken);
    }
}
