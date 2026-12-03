"use client";

import { InstaServiceJourney } from "@/components/insta/InstaServiceJourney";
import { updatePanFields, updatePanDefaults } from "./fields";
import { updatePanSchema } from "./schema";

export function UpdatePanForm() {
  return (
    <InstaServiceJourney
      serviceType="UPDATE_PAN"
      schema={updatePanSchema}
      fields={updatePanFields}
      defaultValues={updatePanDefaults}
    />
  );
}
