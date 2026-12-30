import { z } from "zod";

export const debitCardPinSchema = z
  .object({
    cardNumber: z
      .string()
      .trim()
      .refine((value) => /^\d{16}$/.test(value.replace(/[\s-]/g, "")), "Enter your 16-digit debit card number"),
    dob: z.string().min(1, "Date of birth is required"),
    newPin: z.string().regex(/^\d{4}$/, "New PIN must be exactly 4 digits"),
    confirmPin: z.string().regex(/^\d{4}$/, "Confirm PIN must be exactly 4 digits"),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    path: ["confirmPin"],
    message: "PIN and confirm PIN do not match",
  });

export type DebitCardPinData = z.infer<typeof debitCardPinSchema>;
