package com.hdfc.xpressway.journey.dto;

import com.hdfc.xpressway.insta.model.ServiceType;
import com.hdfc.xpressway.journey.model.JourneyStatus;
import java.time.Instant;
import java.util.Map;

public record ResumeJourneyPayload(
        String srnNumber,
        ServiceType serviceType,
        JourneyStatus status,
        String userName,
        String mobile,
        String customerId,
        String panMasked,
        Map<String, Object> formData,
        Instant expiresAt,
        long remainingSeconds,
        boolean tokenUsed
) {}
