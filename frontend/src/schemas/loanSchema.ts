import { z } from "zod";

export const loanSchema = z
  .object({
    fullName: z.string().trim().min(3, "Full name must be at least 3 characters"),
    panNumber: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Enter a valid 10-character PAN (e.g., ABCDE1234F)"),
    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number starting with 6-9"),
    email: z.string().trim().email("Enter a valid email address"),
    employmentType: z.enum(["SALARIED", "SELF_EMPLOYED"], {
      errorMap: () => ({ message: "Please select your employment type" }),
    }),
    companyName: z.string().trim().min(2, "Company or business name must be at least 2 characters"),
    monthlyIncome: z.coerce
      .number({ invalid_type_error: "Enter a valid monthly net income" })
      .min(15000, "Minimum monthly net income required is ₹15,000"),
    loanAmount: z.coerce
      .number({ invalid_type_error: "Enter a valid loan amount" })
      .min(50000, "Minimum loan amount is ₹50,000")
      .max(4000000, "Maximum loan amount is ₹40,00,000"),
    tenureMonths: z.coerce
      .number({ invalid_type_error: "Enter a valid tenure in months" })
      .int("Tenure must be a whole number of months")
      .min(12, "Minimum tenure is 12 months")
      .max(60, "Maximum tenure is 60 months"),
    journeyMode: z.enum(["UNASSISTED", "ASSISTED"]).default("UNASSISTED"),
    rmCode: z.string().trim().toUpperCase().optional().or(z.literal("")),
    assistedNotes: z.string().trim().max(300, "Assisted notes must be at most 300 characters").optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.journeyMode === "ASSISTED") {
      const code = (data.rmCode ?? "").trim();
      if (code.length < 4 || !/^[A-Z0-9-]{4,15}$/.test(code)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["rmCode"],
          message: "RM code is required in Assisted mode (4-15 chars, A-Z, 0-9, -)",
        });
      }
    }
  });

export type LoanFormData = z.infer<typeof loanSchema>;
