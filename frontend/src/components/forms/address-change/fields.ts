import type { ServiceFieldDef } from "../types";

export const addressChangeFields: ServiceFieldDef[] = [
  {
    name: "currentAddress",
    label: "Current Registered Address",
    type: "textarea",
    placeholder: "Flat / House, Building, Street, Area, City, State, Pincode",
    colSpan: 2,
  },
  {
    name: "newAddressLine1",
    label: "New Address Line 1",
    type: "text",
    placeholder: "Flat / House, Building, Street",
    colSpan: 2,
  },
  {
    name: "newAddressLine2",
    label: "New Address Line 2 (optional)",
    type: "text",
    placeholder: "Area, Landmark",
    colSpan: 2,
  },
  {
    name: "city",
    label: "City",
    type: "text",
    placeholder: "Mumbai",
  },
  {
    name: "state",
    label: "State",
    type: "text",
    placeholder: "Maharashtra",
  },
  {
    name: "pincode",
    label: "Pincode",
    type: "text",
    inputMode: "numeric",
    maxLength: 6,
    placeholder: "400001",
  },
  {
    name: "kycDocumentType",
    label: "KYC Document Type",
    type: "select",
    options: [
      { label: "Aadhaar", value: "AADHAAR" },
      { label: "Passport", value: "PASSPORT" },
      { label: "Voter ID", value: "VOTER_ID" },
    ],
  },
  {
    name: "documentNumber",
    label: "Document Number",
    type: "text",
    placeholder: "Enter document number",
    colSpan: 2,
    helper: "Your address proof document must match the new address.",
  },
];

export const addressChangeDefaults = {
  currentAddress: "",
  newAddressLine1: "",
  newAddressLine2: "",
  city: "",
  state: "",
  pincode: "",
  kycDocumentType: "AADHAAR",
  documentNumber: "",
};
