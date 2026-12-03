import { z } from "zod";

export const debitCardHotlistSchema = z
  .object({
    cardLast4: z
      .string()
      .trim()
      .regex(/^\d{4}$/, "Enter the last 4 digits of your debit card"),
    reason: z.enum(["LOST", "STOLEN", "DAMAGED"], {
      errorMap: () => ({ message: "Select a reason for hot-listing" }),
    }),
    reissue: z.boolean(),
    deliveryAddress: z.string().trim().max(250).optional().or(z.literal("")),
    confirmDelivery: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.reissue) return;
    if (!data.deliveryAddress || data.deliveryAddress.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryAddress"],
        message: "Enter the full delivery address for re-issuance",
      });
    }
    if (!data.confirmDelivery) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmDelivery"],
        message: "Please confirm the delivery address",
      });
    }
  });

export type DebitCardHotlistData = z.infer<typeof debitCardHotlistSchema>;
