import { z } from "zod";

export const updatePanSchema = z.object({
  customerId: z.string().trim().min(4, "Enter your customer ID"),
  fullNameAsPerPan: z.string().trim().min(3, "Enter your full name as per PAN"),
  panNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Enter a valid PAN (e.g., ABCDE1234F)"),
  dob: z.string().min(1, "Date of birth is required"),
});

export type UpdatePanData = z.infer<typeof updatePanSchema>;
