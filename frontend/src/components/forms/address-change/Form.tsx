"use client";

import { ServiceRequestFlow } from "../ServiceRequestFlow";
import { addressChangeDefaults, addressChangeFields } from "./fields";
import { addressChangeSchema } from "./schema";

export function AddressChangeForm() {
  return (
    <ServiceRequestFlow
      serviceType="ADDRESS_CHANGE"
      title="Address Change"
      description="Update your registered address with a valid KYC document."
      schema={addressChangeSchema}
      fields={addressChangeFields}
      defaultValues={addressChangeDefaults}
    />
  );
}
