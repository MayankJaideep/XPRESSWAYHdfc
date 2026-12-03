"use client";

import { InstaServiceJourney } from "@/components/insta/InstaServiceJourney";
import { debitCardPinFields, debitCardPinDefaults } from "./fields";
import { debitCardPinSchema } from "./schema";

export function DebitCardPinForm() {
  return (
    <InstaServiceJourney
      serviceType="DEBIT_CARD_PIN"
      schema={debitCardPinSchema}
      fields={debitCardPinFields}
      defaultValues={debitCardPinDefaults}
    />
  );
}
