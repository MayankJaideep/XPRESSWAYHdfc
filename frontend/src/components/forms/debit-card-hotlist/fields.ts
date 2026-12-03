import type { ServiceFieldDef } from "../types";

export const debitCardHotlistFields: ServiceFieldDef[] = [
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
    name: "reason",
    label: "Reason for Hot-listing",
    type: "select",
    options: [
      { label: "Lost", value: "LOST" },
      { label: "Stolen", value: "STOLEN" },
      { label: "Damaged", value: "DAMAGED" },
    ],
  },
  {
    name: "reissue",
    label: "Re-issue a replacement debit card",
    type: "checkbox",
    helper: "A new card will be dispatched to your confirmed address.",
    colSpan: 2,
  },
  {
    name: "deliveryAddress",
    label: "Delivery Address",
    type: "textarea",
    placeholder: "Flat / House, Building, Street, Area, City, State, Pincode",
    helper: "Required when re-issue is enabled.",
    colSpan: 2,
  },
  {
    name: "confirmDelivery",
    label: "I confirm the delivery address above is correct",
    type: "checkbox",
    helper: "Required when re-issue is enabled.",
    colSpan: 2,
  },
];

export const debitCardHotlistDefaults = {
  cardLast4: "",
  reason: "LOST",
  reissue: true,
  deliveryAddress: "",
  confirmDelivery: false,
};
