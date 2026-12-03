package com.hdfc.xpressway.admin.config;

import org.springframework.graphql.server.WebGraphQlInterceptor;
import org.springframework.graphql.server.WebGraphQlRequest;
import org.springframework.graphql.server.WebGraphQlResponse;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
public class AdminGraphQlHeaderInterceptor implements WebGraphQlInterceptor {

    public static final String ADMIN_TOKEN_CONTEXT_KEY = "adminToken";

    @Override
    public Mono<WebGraphQlResponse> intercept(WebGraphQlRequest request, Chain chain) {
        String header = request.getHeaders().getFirst("Authorization");
        if (header == null || header.isBlank()) {
            header = request.getHeaders().getFirst("X-Admin-Token");
        }
        String token = header == null ? "" : header;
        request.configureExecutionInput((executionInput, builder) -> {
            builder.graphQLContext(context -> context.put(ADMIN_TOKEN_CONTEXT_KEY, token));
            return executionInput;
        });
        return chain.next(request);
    }
}
