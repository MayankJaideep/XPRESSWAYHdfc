"use client";

import { ServiceRequestFlow } from "../ServiceRequestFlow";
import { aepsControlDefaults, aepsControlFields } from "./fields";
import { aepsControlSchema } from "./schema";

export function AepsControlForm() {
  return (
    <ServiceRequestFlow
      serviceType="AEPS_CONTROL"
      title="Enable / Disable AePS"
      description="Control Aadhaar-enabled payment services for your HDFC Bank account."
      schema={aepsControlSchema}
      fields={aepsControlFields}
      defaultValues={aepsControlDefaults}
    />
  );
}
