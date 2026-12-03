export type ServiceFieldType =
  | "text"
  | "tel"
  | "number"
  | "date"
  | "select"
  | "radio"
  | "checkbox"
  | "textarea"
  | "password";

export interface ServiceFieldOption {
  label: string;
  value: string;
}

export interface ServiceFieldDef {
  name: string;
  label: string;
  type: ServiceFieldType;
  placeholder?: string;
  helper?: string;
  options?: ServiceFieldOption[];
  colSpan?: 1 | 2;
  maxLength?: number;
  inputMode?: "text" | "numeric" | "tel" | "decimal";
  uppercase?: boolean;
  prefix?: string;
  rows?: number;
}
