"use client";

import { ServiceRequestFlow } from "../ServiceRequestFlow";
import { updatePanDefaults, updatePanFields } from "./fields";
import { updatePanSchema } from "./schema";

export function UpdatePanForm() {
  return (
    <ServiceRequestFlow
      serviceType="UPDATE_PAN"
      title="Update PAN"
      description="Update or link your PAN details with HDFC Bank records."
      schema={updatePanSchema}
      fields={updatePanFields}
      defaultValues={updatePanDefaults}
    />
  );
}
