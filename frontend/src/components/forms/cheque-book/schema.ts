import { z } from "zod";

export const chequeBookSchema = z.object({
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{9,18}$/, "Enter a valid 9-18 digit account number"),
  leaves: z.enum(["10", "25", "50"], {
    errorMap: () => ({ message: "Select the number of cheque leaves" }),
  }),
  deliveryType: z.enum(["REGISTERED", "BRANCH_PICKUP"], {
    errorMap: () => ({ message: "Select a delivery option" }),
  }),
});

export type ChequeBookData = z.infer<typeof chequeBookSchema>;
