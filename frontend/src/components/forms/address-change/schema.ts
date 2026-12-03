import { z } from "zod";

export const addressChangeSchema = z.object({
  currentAddress: z.string().trim().min(10, "Enter your current registered address"),
  newAddressLine1: z.string().trim().min(5, "Enter address line 1"),
  newAddressLine2: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().trim().min(2, "Enter your state"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  kycDocumentType: z.enum(["AADHAAR", "PASSPORT", "VOTER_ID"], {
    errorMap: () => ({ message: "Select a KYC document type" }),
  }),
  documentNumber: z.string().trim().min(4, "Enter the document number"),
});

export type AddressChangeData = z.infer<typeof addressChangeSchema>;
