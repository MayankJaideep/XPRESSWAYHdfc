import type { ServiceFieldDef } from "../types";

export const aepsControlFields: ServiceFieldDef[] = [
  {
    name: "accountNumber",
    label: "Account Number",
    type: "text",
    inputMode: "numeric",
    maxLength: 18,
    placeholder: "50100123456789",
  },
  {
    name: "aadhaarLast4",
    label: "Aadhaar Last 4 Digits",
    type: "text",
    inputMode: "numeric",
    maxLength: 4,
    placeholder: "1234",
    helper: "Only the last 4 digits are required for verification.",
  },
  {
    name: "action",
    label: "AePS Action",
    type: "radio",
    options: [
      { label: "Enable AePS", value: "ENABLE" },
      { label: "Disable AePS", value: "DISABLE" },
    ],
    colSpan: 2,
  },
  {
    name: "declaration",
    label:
      "I authorise HDFC Bank to enable or disable Aadhaar-enabled payment services on my account as requested above.",
    type: "checkbox",
    colSpan: 2,
  },
];

export const aepsControlDefaults = {
  accountNumber: "",
  aadhaarLast4: "",
  action: "ENABLE",
  declaration: false,
};
