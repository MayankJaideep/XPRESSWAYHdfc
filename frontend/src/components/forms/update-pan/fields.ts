import type { ServiceFieldDef } from "../types";

export const updatePanFields: ServiceFieldDef[] = [
  {
    name: "customerId",
    label: "Customer ID",
    type: "text",
    placeholder: "HDFC00012345",
  },
  {
    name: "fullNameAsPerPan",
    label: "Full Name as per PAN",
    type: "text",
    placeholder: "AARAV RAJESH SHARMA",
    colSpan: 2,
  },
  {
    name: "panNumber",
    label: "PAN Number",
    type: "text",
    maxLength: 10,
    placeholder: "ABCDE1234F",
    uppercase: true,
    helper: "10-character PAN in the format ABCDE1234F.",
  },
  {
    name: "dob",
    label: "Date of Birth",
    type: "date",
  },
];

export const updatePanDefaults = {
  customerId: "",
  fullNameAsPerPan: "",
  panNumber: "",
  dob: "",
};
