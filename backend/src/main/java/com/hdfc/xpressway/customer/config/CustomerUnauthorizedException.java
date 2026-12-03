package com.hdfc.xpressway.customer.config;

public class CustomerUnauthorizedException extends RuntimeException {

    public CustomerUnauthorizedException(String message) {
        super(message);
    }
}
