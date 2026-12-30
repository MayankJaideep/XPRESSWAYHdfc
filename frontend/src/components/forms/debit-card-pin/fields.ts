import type { ServiceFieldDef } from "../types";

export const debitCardPinFields: ServiceFieldDef[] = [
  {
    name: "cardNumber",
    label: "Debit Card Number",
    type: "text",
    inputMode: "numeric",
    maxLength: 19,
    placeholder: "1234 5678 9012 3456",
    helper: "16-digit number on the front of your HDFC Bank debit card.",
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
  cardNumber: "",
  dob: "",
  newPin: "",
  confirmPin: "",
};
