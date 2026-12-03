"use client";

import { InstaServiceJourney } from "@/components/insta/InstaServiceJourney";
import { addressChangeFields, addressChangeDefaults } from "./fields";
import { addressChangeSchema } from "./schema";

export function AddressChangeForm() {
  return (
    <InstaServiceJourney
      serviceType="ADDRESS_CHANGE"
      schema={addressChangeSchema}
      fields={addressChangeFields}
      defaultValues={addressChangeDefaults}
    />
  );
}
