"use client";

import { ServiceRequestFlow } from "../ServiceRequestFlow";
import { debitCardPinDefaults, debitCardPinFields } from "./fields";
import { debitCardPinSchema } from "./schema";

export function DebitCardPinForm() {
  return (
    <ServiceRequestFlow
      serviceType="DEBIT_CARD_PIN"
      title="Debit Card Insta Pin Regeneration"
      description="Verify your card and date of birth, then set a new 4-digit PIN instantly."
      schema={debitCardPinSchema}
      fields={debitCardPinFields}
      defaultValues={debitCardPinDefaults}
    />
  );
}
