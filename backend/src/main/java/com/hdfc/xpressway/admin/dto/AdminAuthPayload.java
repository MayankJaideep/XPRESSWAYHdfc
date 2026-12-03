package com.hdfc.xpressway.admin.dto;

public record AdminAuthPayload(String token, String username, long expiresInSeconds) {
}
