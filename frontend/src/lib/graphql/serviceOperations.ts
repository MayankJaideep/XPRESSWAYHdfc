import { gql } from "@apollo/client";

export type ServiceType =
  | "PERSONAL_LOAN"
  | "DEBIT_CARD_PIN"
  | "DEBIT_CARD_HOTLIST"
  | "CHEQUE_BOOK"
  | "ADDRESS_CHANGE"
  | "UPDATE_PAN"
  | "AEPS_CONTROL";

export type RequestStatus = "SUBMITTED" | "APPROVED" | "REJECTED";

export interface ServiceRequestRecord {
  id: string;
  referenceNumber: string;
  serviceType: ServiceType;
  customerName: string;
  mobile: string;
  customerId: string;
  payloadJson: string;
  status: RequestStatus;
  adminRemarks?: string | null;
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

export interface AdminAuthPayload {
  token: string;
  username: string;
  expiresInSeconds: number;
}

const SERVICE_REQUEST_FIELDS = `
  id
  referenceNumber
  serviceType
  customerName
  mobile
  customerId
  payloadJson
  status
  adminRemarks
  createdAt
`;

export const SUBMIT_SERVICE_REQUEST = gql`
  mutation SubmitServiceRequest($input: ServiceRequestInput!) {
    submitServiceRequest(input: $input) {
      ${SERVICE_REQUEST_FIELDS}
    }
  }
`;

export const TRACK_SERVICE_REQUEST = gql`
  query TrackServiceRequest($referenceNumber: String!) {
    trackServiceRequest(referenceNumber: $referenceNumber) {
      ${SERVICE_REQUEST_FIELDS}
    }
  }
`;

export const ALL_SERVICE_REQUESTS = gql`
  query AllServiceRequests($serviceType: ServiceType, $status: RequestStatus) {
    allServiceRequests(serviceType: $serviceType, status: $status) {
      ${SERVICE_REQUEST_FIELDS}
    }
  }
`;

export const UPDATE_SERVICE_REQUEST_STATUS = gql`
  mutation UpdateServiceRequestStatus($id: ID!, $status: RequestStatus!, $remarks: String) {
    updateServiceRequestStatus(id: $id, status: $status, remarks: $remarks) {
      ${SERVICE_REQUEST_FIELDS}
    }
  }
`;

export const ADMIN_LOGIN = gql`
  mutation AdminLogin($email: String!, $password: String!) {
    adminLogin(email: $email, password: $password) {
      token
      username
      expiresInSeconds
    }
  }
`;

export const VERIFY_ADMIN_SESSION = gql`
  query VerifyAdminSession {
    verifyAdminSession
  }
`;

export const GENERATE_SERVICE_REQUEST_REVIEW_SUGGESTION = gql`
  query GenerateServiceRequestReviewSuggestion($id: ID!) {
    generateServiceRequestSuggestion(id: $id) {
      summary
      riskLevel
      flags
      suggestedDecision
      suggestedRemarks
      source
    }
  }
`;
