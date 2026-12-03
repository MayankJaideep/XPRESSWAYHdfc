import { gql } from "@apollo/client";
import type { ServiceType } from "./serviceOperations";

export type JourneyStatus =
  | "DRAFT_INITIATED"
  | "LINK_ACTIVE"
  | "LINK_OPENED"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "LINK_DISABLED";

export interface JourneyEvent {
  eventType: string;
  description: string;
  timestamp: string;
  actor: string;
}

export interface ServiceJourney {
  id: string;
  srnNumber: string;
  serviceType: ServiceType;
  userName: string;
  mobile: string;
  customerId?: string | null;
  customerEmail?: string | null;
  panMasked?: string | null;
  formDataJson?: string | null;
  status: JourneyStatus;
  resumeToken?: string | null;
  tokenUsed: boolean;
  expiresAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  adminRemarks?: string | null;
  events: JourneyEvent[];
}

export interface ResumeLinkPayload {
  srnNumber: string;
  resumeToken: string;
  resumeUrl: string;
  expiresAt: string;
}

export interface ResumeJourneyPayload {
  srnNumber: string;
  serviceType: ServiceType;
  status: JourneyStatus;
  userName: string;
  mobile: string;
  customerId?: string | null;
  panMasked?: string | null;
  formDataJson?: string | null;
  expiresAt?: string | null;
  remainingSeconds: number;
  tokenUsed: boolean;
}

const JOURNEY_FIELDS = `
  id
  srnNumber
  serviceType
  userName
  mobile
  customerId
  customerEmail
  panMasked
  formDataJson
  status
  resumeToken
  tokenUsed
  expiresAt
  createdAt
  updatedAt
  adminRemarks
  events { eventType description timestamp actor }
`;

export const SAVE_DRAFT_JOURNEY = gql`
  mutation SaveDraftJourney($input: DraftJourneyInput!) {
    saveDraftJourney(input: $input) {
      srnNumber
      resumeToken
      resumeUrl
      expiresAt
    }
  }
`;

export const ACCESS_RESUME_LINK = gql`
  query AccessResumeLink($token: String!) {
    accessResumeLink(token: $token) {
      srnNumber
      serviceType
      status
      userName
      mobile
      customerId
      panMasked
      formDataJson
      expiresAt
      remainingSeconds
      tokenUsed
    }
  }
`;

export const SUBMIT_JOURNEY = gql`
  mutation SubmitJourney($input: SubmitJourneyInput!) {
    submitJourney(input: $input) {
      ${JOURNEY_FIELDS}
    }
  }
`;

export const TRACK_JOURNEY_BY_SRN = gql`
  query TrackJourneyBySrn($srnNumber: String!) {
    trackJourneyBySrn(srnNumber: $srnNumber) {
      ${JOURNEY_FIELDS}
    }
  }
`;

export const ALL_SERVICE_JOURNEYS = gql`
  query AllServiceJourneys($serviceType: ServiceType, $status: JourneyStatus) {
    allServiceJourneys(serviceType: $serviceType, status: $status) {
      ${JOURNEY_FIELDS}
    }
  }
`;

export const ADMIN_DISABLE_JOURNEY_LINK = gql`
  mutation AdminDisableJourneyLink($id: ID!, $reason: String) {
    adminDisableJourneyLink(id: $id, reason: $reason) { ${JOURNEY_FIELDS} }
  }
`;

export const ADMIN_REGENERATE_JOURNEY_LINK = gql`
  mutation AdminRegenerateJourneyLink($id: ID!) {
    adminRegenerateJourneyLink(id: $id) {
      srnNumber resumeToken resumeUrl expiresAt
    }
  }
`;

export const ADMIN_REVIEW_JOURNEY = gql`
  mutation AdminReviewJourney($id: ID!, $status: JourneyStatus!, $remarks: String) {
    adminReviewJourney(id: $id, status: $status, remarks: $remarks) { ${JOURNEY_FIELDS} }
  }
`;
