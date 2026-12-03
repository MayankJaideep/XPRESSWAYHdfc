import { gql } from "@apollo/client";
import type { LoanApplicationRecord } from "./loanOperations";
import type { ServiceRequestRecord } from "./serviceOperations";

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  createdAt: string;
}

export interface CustomerAuthPayload {
  token: string;
  customer: CustomerProfile;
  expiresInSeconds: number;
}

const CUSTOMER_FIELDS = `
  id
  fullName
  email
  mobile
  createdAt
`;

const LOAN_REQUEST_FIELDS = `
  id
  fullName
  mobile
  email
  loanAmount
  tenureMonths
  emi
  status
  adminRemarks
  journeyMode
  rmCode
  createdAt
`;

const SERVICE_REQUEST_FIELDS = `
  id
  referenceNumber
  serviceType
  customerName
  mobile
  customerId
  status
  adminRemarks
  createdAt
`;

export const REGISTER_CUSTOMER = gql`
  mutation RegisterCustomer($input: CustomerRegistrationInput!) {
    registerCustomer(input: $input) {
      token
      expiresInSeconds
      customer {
        ${CUSTOMER_FIELDS}
      }
    }
  }
`;

export const CUSTOMER_LOGIN = gql`
  mutation CustomerLogin($email: String!, $password: String!) {
    customerLogin(email: $email, password: $password) {
      token
      expiresInSeconds
      customer {
        ${CUSTOMER_FIELDS}
      }
    }
  }
`;

export const CURRENT_CUSTOMER = gql`
  query CurrentCustomer {
    currentCustomer {
      ${CUSTOMER_FIELDS}
    }
  }
`;

export const MY_LOAN_APPLICATIONS = gql`
  query MyLoanApplications {
    myLoanApplications {
      ${LOAN_REQUEST_FIELDS}
    }
  }
`;

export const MY_SERVICE_REQUESTS = gql`
  query MyServiceRequests {
    myServiceRequests {
      ${SERVICE_REQUEST_FIELDS}
    }
  }
`;

const JOURNEY_FIELDS = `
  id
  srnNumber
  serviceType
  userName
  mobile
  panMasked
  status
  resumeToken
  tokenUsed
  expiresAt
  createdAt
  updatedAt
  adminRemarks
  events { eventType description timestamp actor }
`;

export const MY_SERVICE_JOURNEYS = gql`
  query MyServiceJourneys {
    myServiceJourneys {
      ${JOURNEY_FIELDS}
    }
  }
`;

export type MyLoanApplication = Pick<
  LoanApplicationRecord,
  | "id"
  | "fullName"
  | "mobile"
  | "email"
  | "loanAmount"
  | "tenureMonths"
  | "emi"
  | "status"
  | "adminRemarks"
  | "journeyMode"
  | "rmCode"
  | "createdAt"
>;

export type MyServiceRequest = Pick<
  ServiceRequestRecord,
  | "id"
  | "referenceNumber"
  | "serviceType"
  | "customerName"
  | "mobile"
  | "customerId"
  | "status"
  | "adminRemarks"
  | "createdAt"
>;
