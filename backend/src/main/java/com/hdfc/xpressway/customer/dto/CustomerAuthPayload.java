package com.hdfc.xpressway.customer.dto;

import com.hdfc.xpressway.customer.model.Customer;

public record CustomerAuthPayload(String token, Customer customer, long expiresInSeconds) {
}
