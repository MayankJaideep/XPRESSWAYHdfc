package com.hdfc.xpressway.journey.dto;

import java.time.Instant;

public record ResumeLinkPayload(
        String srnNumber,
        String resumeToken,
        String resumeUrl,
        Instant expiresAt
) {}
