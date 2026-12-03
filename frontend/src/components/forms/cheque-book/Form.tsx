"use client";

import { InstaServiceJourney } from "@/components/insta/InstaServiceJourney";
import { chequeBookFields, chequeBookDefaults } from "./fields";
import { chequeBookSchema } from "./schema";

export function ChequeBookForm() {
  return (
    <InstaServiceJourney
      serviceType="CHEQUE_BOOK"
      schema={chequeBookSchema}
      fields={chequeBookFields}
      defaultValues={chequeBookDefaults}
    />
  );
}
