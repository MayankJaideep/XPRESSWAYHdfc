"use client";

import { ServiceRequestFlow } from "../ServiceRequestFlow";
import { chequeBookDefaults, chequeBookFields } from "./fields";
import { chequeBookSchema } from "./schema";

export function ChequeBookForm() {
  return (
    <ServiceRequestFlow
      serviceType="CHEQUE_BOOK"
      title="Cheque Book Request"
      description="Choose your cheque leaves and get a new cheque book delivered or picked up."
      schema={chequeBookSchema}
      fields={chequeBookFields}
      defaultValues={chequeBookDefaults}
    />
  );
}
