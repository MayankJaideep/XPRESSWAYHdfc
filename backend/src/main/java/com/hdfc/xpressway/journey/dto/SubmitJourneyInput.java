package com.hdfc.xpressway.journey.dto;

import com.hdfc.xpressway.insta.model.ServiceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.Map;

public record SubmitJourneyInput(
        String resumeToken,
        ServiceType serviceType,
        @NotBlank(message = "User name is required") String userName,
        @NotBlank(message = "Mobile is required") String mobile,
        String customerId,
        String panNumber,
        @NotNull(message = "Form data is required") Map<String, Object> formData
) {}
