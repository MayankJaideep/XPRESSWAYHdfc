import { z } from "zod";

export const debitCardPinSchema = z
  .object({
    cardLast4: z
      .string()
      .trim()
      .regex(/^\d{4}$/, "Enter the last 4 digits of your debit card"),
    dob: z.string().min(1, "Date of birth is required"),
    newPin: z.string().regex(/^\d{4}$/, "New PIN must be exactly 4 digits"),
    confirmPin: z.string().regex(/^\d{4}$/, "Confirm PIN must be exactly 4 digits"),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    path: ["confirmPin"],
    message: "PIN and confirm PIN do not match",
  });

export type DebitCardPinData = z.infer<typeof debitCardPinSchema>;
