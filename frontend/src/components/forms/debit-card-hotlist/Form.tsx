"use client";

import { ServiceRequestFlow } from "../ServiceRequestFlow";
import { debitCardHotlistDefaults, debitCardHotlistFields } from "./fields";
import { debitCardHotlistSchema } from "./schema";

export function DebitCardHotlistForm() {
  return (
    <ServiceRequestFlow
      serviceType="DEBIT_CARD_HOTLIST"
      title="Debit Card Hot-listing & Re-issuance"
      description="Block a lost, stolen or damaged card and request a replacement if needed."
      schema={debitCardHotlistSchema}
      fields={debitCardHotlistFields}
      defaultValues={debitCardHotlistDefaults}
    />
  );
}
