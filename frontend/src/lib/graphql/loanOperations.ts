import { gql } from "@apollo/client";

export type EmploymentType = "SALARIED" | "SELF_EMPLOYED";
export type JourneyMode = "UNASSISTED" | "ASSISTED";
export type LoanStatus =
  | "DRAFT_ASSISTED"
  | "PRE_APPROVED"
  | "UNDER_REVIEW"
  | "ASSISTED_REVIEW"
  | "APPROVED"
  | "REJECTED";

export interface LoanApplicationRecord {
  id: string;
  fullName: string;
  panNumber: string;
  mobile: string;
  email: string;
  employmentType: EmploymentType;
  companyName: string;
  monthlyIncome: number;
  loanAmount: number;
  tenureMonths: number;
  emi: number;
  status: LoanStatus;
  adminRemarks?: string | null;
  journeyMode: JourneyMode;
  rmCode?: string | null;
  assistedNotes?: string | null;
  callbackRequested: boolean;
  createdAt: string;
}

export interface AiReviewSuggestion {
  summary: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | string;
  flags: string[];
  suggestedDecision: "APPROVE" | "REJECT" | "MANUAL_REVIEW" | string;
  suggestedRemarks: string;
  source: string;
}

const APP_FIELDS = `
  id
  fullName
  panNumber
  mobile
  email
  employmentType
  companyName
  monthlyIncome
  loanAmount
  tenureMonths
  emi
  status
  adminRemarks
  journeyMode
  rmCode
  assistedNotes
  callbackRequested
  createdAt
`;

export const SUBMIT_LOAN_APPLICATION = gql`
  mutation SubmitLoanApplication($input: LoanApplicationInput!) {
    submitLoanApplication(input: $input) {
      ${APP_FIELDS}
    }
  }
`;

export const SAVE_ASSISTED_DRAFT = gql`
  mutation SaveAssistedDraft($input: LoanApplicationInput!) {
    saveAssistedDraft(input: $input) {
      ${APP_FIELDS}
    }
  }
`;

export const REQUEST_CALLBACK = gql`
  mutation RequestCallback($applicationId: ID, $mobile: String!, $rmCode: String) {
    requestCallback(applicationId: $applicationId, mobile: $mobile, rmCode: $rmCode)
  }
`;

export const UPDATE_LOAN_STATUS = gql`
  mutation UpdateLoanStatus($id: ID!, $status: LoanStatus!, $remarks: String) {
    updateLoanStatus(id: $id, status: $status, remarks: $remarks) {
      ${APP_FIELDS}
    }
  }
`;

export const GET_ALL_APPLICATIONS = gql`
  query AllApplications {
    allApplications {
      ${APP_FIELDS}
    }
  }
`;

export const GET_APPLICATION = gql`
  query GetApplication($id: ID!) {
    getApplication(id: $id) {
      ${APP_FIELDS}
    }
  }
`;

export const GENERATE_LOAN_REVIEW_SUGGESTION = gql`
  query GenerateLoanReviewSuggestion($id: ID!) {
    generateLoanReviewSuggestion(id: $id) {
      summary
      riskLevel
      flags
      suggestedDecision
      suggestedRemarks
      source
    }
  }
`;
