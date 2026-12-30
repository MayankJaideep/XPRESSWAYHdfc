package com.hdfc.xpressway.insta.dto;

import com.hdfc.xpressway.insta.model.ServiceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ServiceRequestInput(
        @NotNull(message = "Service type is required")
        ServiceType serviceType,

        @NotBlank(message = "Customer name is required")
        @Size(max = 120, message = "Customer name is too long")
        String customerName,

        @NotBlank(message = "Registered mobile number is required")
        @Pattern(regexp = "^(?:[6-9]\\d{9}|X{6}\\d{4}|\\*{6}\\d{4})$", message = "Enter a valid 10-digit Indian mobile number")
        String mobile,

        @NotBlank(message = "Customer ID is required")
        @Size(max = 30, message = "Customer ID is too long")
        String customerId,

        @NotBlank(message = "Service details are required")
        @Size(max = 8000, message = "Service details are too large")
        String payloadJson
) {
}
