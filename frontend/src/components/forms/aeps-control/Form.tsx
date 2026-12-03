"use client";

import { InstaServiceJourney } from "@/components/insta/InstaServiceJourney";
import { aepsControlFields, aepsControlDefaults } from "./fields";
import { aepsControlSchema } from "./schema";

export function AepsControlForm() {
  return (
    <InstaServiceJourney
      serviceType="AEPS_CONTROL"
      schema={aepsControlSchema}
      fields={aepsControlFields}
      defaultValues={aepsControlDefaults}
    />
  );
}
