import { gql } from "@apollo/client";

export interface LoanApplicationRecord {
  id: string;
  fullName: string;
  panNumber: string;
  mobile: string;
  email: string;
  employmentType: "SALARIED" | "SELF_EMPLOYED";
  companyName: string;
  monthlyIncome: number;
  loanAmount: number;
  tenureMonths: number;
  emi: number;
  status: "PRE_APPROVED" | "UNDER_REVIEW";
  createdAt: string;
}

export const SUBMIT_LOAN_APPLICATION = gql`
  mutation SubmitLoanApplication($input: LoanApplicationInput!) {
    submitLoanApplication(input: $input) {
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
      createdAt
    }
  }
`;

export const GET_ALL_APPLICATIONS = gql`
  query AllApplications {
    allApplications {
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
      createdAt
    }
  }
`;

export const GET_APPLICATION = gql`
  query GetApplication($id: ID!) {
    getApplication(id: $id) {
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
      createdAt
    }
  }
`;
