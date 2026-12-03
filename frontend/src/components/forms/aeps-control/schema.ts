import { z } from "zod";

export const aepsControlSchema = z.object({
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{9,18}$/, "Enter a valid 9-18 digit account number"),
  aadhaarLast4: z.string().trim().regex(/^\d{4}$/, "Enter the last 4 digits of your Aadhaar"),
  action: z.enum(["ENABLE", "DISABLE"], {
    errorMap: () => ({ message: "Select an AePS action" }),
  }),
  declaration: z.boolean().refine((value) => value === true, {
    message: "You must accept the declaration to continue",
  }),
});

export type AepsControlData = z.infer<typeof aepsControlSchema>;
