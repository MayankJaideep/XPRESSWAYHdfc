package com.hdfc.xpressway.customer.controller;

import com.hdfc.xpressway.customer.config.CustomerGraphQlHeaderInterceptor;
import com.hdfc.xpressway.customer.dto.CustomerAuthPayload;
import com.hdfc.xpressway.customer.dto.CustomerRegistrationInput;
import com.hdfc.xpressway.customer.model.Customer;
import com.hdfc.xpressway.customer.service.CustomerAuthService;
import jakarta.validation.Valid;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.ContextValue;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;

@Controller
@Validated
public class CustomerGraphQLController {

    private final CustomerAuthService customerAuthService;

    public CustomerGraphQLController(CustomerAuthService customerAuthService) {
        this.customerAuthService = customerAuthService;
    }

    @MutationMapping
    public CustomerAuthPayload registerCustomer(@Argument @Valid CustomerRegistrationInput input) {
        return customerAuthService.register(input);
    }

    @MutationMapping
    public CustomerAuthPayload customerLogin(@Argument String email, @Argument String password) {
        return customerAuthService.login(email, password);
    }

    @QueryMapping
    public Customer currentCustomer(
            @ContextValue(name = CustomerGraphQlHeaderInterceptor.CUSTOMER_TOKEN_CONTEXT_KEY, required = false)
            String customerToken) {
        return customerAuthService.findCurrentCustomer(customerToken).orElse(null);
    }
}
