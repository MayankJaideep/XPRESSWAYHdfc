"use client";

import { InstaServiceJourney } from "@/components/insta/InstaServiceJourney";
import { debitCardHotlistFields, debitCardHotlistDefaults } from "./fields";
import { debitCardHotlistSchema } from "./schema";

export function DebitCardHotlistForm() {
  return (
    <InstaServiceJourney
      serviceType="DEBIT_CARD_HOTLIST"
      schema={debitCardHotlistSchema}
      fields={debitCardHotlistFields}
      defaultValues={debitCardHotlistDefaults}
    />
  );
}
