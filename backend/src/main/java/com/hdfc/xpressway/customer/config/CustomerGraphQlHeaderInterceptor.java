package com.hdfc.xpressway.customer.config;

import org.springframework.graphql.server.WebGraphQlInterceptor;
import org.springframework.graphql.server.WebGraphQlRequest;
import org.springframework.graphql.server.WebGraphQlResponse;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
public class CustomerGraphQlHeaderInterceptor implements WebGraphQlInterceptor {

    public static final String CUSTOMER_TOKEN_CONTEXT_KEY = "customerToken";

    @Override
    public Mono<WebGraphQlResponse> intercept(WebGraphQlRequest request, Chain chain) {
        String token = request.getHeaders().getFirst("X-Customer-Token");
        String rawToken = token == null ? "" : token;
        request.configureExecutionInput((executionInput, builder) -> {
            builder.graphQLContext(context -> context.put(CUSTOMER_TOKEN_CONTEXT_KEY, rawToken));
            return executionInput;
        });
        return chain.next(request);
    }
}
