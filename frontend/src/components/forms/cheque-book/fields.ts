import type { ServiceFieldDef } from "../types";

export const chequeBookFields: ServiceFieldDef[] = [
  {
    name: "accountNumber",
    label: "Account Number",
    type: "text",
    inputMode: "numeric",
    maxLength: 18,
    placeholder: "50100123456789",
    helper: "Enter your HDFC Bank savings or current account number.",
  },
  {
    name: "leaves",
    label: "Number of Cheque Leaves",
    type: "select",
    options: [
      { label: "10 leaves", value: "10" },
      { label: "25 leaves", value: "25" },
      { label: "50 leaves", value: "50" },
    ],
  },
  {
    name: "deliveryType",
    label: "Delivery Address Type",
    type: "select",
    options: [
      { label: "Registered Address", value: "REGISTERED" },
      { label: "Branch Pickup", value: "BRANCH_PICKUP" },
    ],
    colSpan: 2,
  },
];

export const chequeBookDefaults = {
  accountNumber: "",
  leaves: "25",
  deliveryType: "REGISTERED",
};
