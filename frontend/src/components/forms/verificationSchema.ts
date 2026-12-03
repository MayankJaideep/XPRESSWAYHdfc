import { z } from "zod";

export const DEMO_OTP: string = "123456";

export const verificationSchema = z.object({
  customerName: z.string().trim().min(3, "Enter your full name as per bank records"),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number starting with 6-9"),
  customerId: z.string().trim().min(4, "Enter your HDFC Bank customer ID"),
  otp: z
    .string()
    .regex(/^\d{6}$/, "Enter the 6-digit OTP")
    .refine((value) => value === DEMO_OTP, "Incorrect OTP. Use 123456 for this demo."),
});

export type VerificationData = z.infer<typeof verificationSchema>;
