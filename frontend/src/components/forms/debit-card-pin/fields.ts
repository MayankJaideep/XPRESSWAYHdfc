import type { ServiceFieldDef } from "../types";

export const debitCardPinFields: ServiceFieldDef[] = [
  {
    name: "cardLast4",
    label: "Debit Card Last 4 Digits",
    type: "text",
    inputMode: "numeric",
    maxLength: 4,
    placeholder: "1234",
    helper: "Found on the front of your HDFC Bank debit card.",
  },
  {
    name: "dob",
    label: "Date of Birth",
    type: "date",
  },
  {
    name: "newPin",
    label: "New 4-digit PIN",
    type: "password",
    inputMode: "numeric",
    maxLength: 4,
    placeholder: "••••",
  },
  {
    name: "confirmPin",
    label: "Confirm New PIN",
    type: "password",
    inputMode: "numeric",
    maxLength: 4,
    placeholder: "••••",
  },
];

export const debitCardPinDefaults = {
  cardLast4: "",
  dob: "",
  newPin: "",
  confirmPin: "",
};
