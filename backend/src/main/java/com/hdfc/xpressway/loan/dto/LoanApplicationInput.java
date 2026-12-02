package com.hdfc.xpressway.loan.dto;

import com.hdfc.xpressway.loan.model.EmploymentType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record LoanApplicationInput(
        @NotBlank(message = "Full name is required")
        @Size(min = 3, max = 120, message = "Full name must be between 3 and 120 characters")
        String fullName,

        @NotBlank(message = "PAN number is required")
        @Pattern(
                regexp = "^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$",
                message = "PAN must follow the format ABCDE1234F"
        )
        String panNumber,

        @NotBlank(message = "Mobile number is required")
        @Pattern(
                regexp = "^[6-9]\\d{9}$",
                message = "Mobile number must be a valid 10-digit Indian number"
        )
        String mobile,

        @NotBlank(message = "Email address is required")
        @Email(message = "Please provide a valid email address")
        String email,

        @NotNull(message = "Employment type is required")
        EmploymentType employmentType,

        @NotBlank(message = "Company or business name is required")
        @Size(min = 2, max = 120, message = "Company name must be at least 2 characters")
        String companyName,

        @NotNull(message = "Monthly income is required")
        @DecimalMin(value = "15000.0", message = "Minimum monthly net income must be ₹15,000")
        Double monthlyIncome,

        @NotNull(message = "Loan amount is required")
        @DecimalMin(value = "50000.0", message = "Minimum loan amount is ₹50,000")
        @DecimalMax(value = "4000000.0", message = "Maximum loan amount is ₹40,00,000")
        Double loanAmount,

        @NotNull(message = "Tenure is required")
        @Min(value = 12, message = "Minimum tenure is 12 months")
        @Max(value = 60, message = "Maximum tenure is 60 months")
        Integer tenureMonths
) {
}
