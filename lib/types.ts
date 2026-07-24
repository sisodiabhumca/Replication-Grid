export type ClaimStatus =
  | "reproduced"
  | "partial"
  | "sensitive"
  | "contradicted"
  | "pending";

export type PipelineStatus = "complete" | "running" | "queued" | "blocked";

export interface EvidenceLink {
  id: string;
  kind: "figure" | "table" | "code" | "dataset" | "citation";
  label: string;
  locator: string;
}

export interface Claim {
  id: string;
  statement: string;
  section: string;
  importance: "primary" | "supporting";
  status: ClaimStatus;
  confidence: number;
  evidence: EvidenceLink[];
  finding?: string;
}

export interface PipelineStage {
  id: string;
  label: string;
  detail: string;
  status: PipelineStatus;
  duration?: string;
}

export interface ReplicationProject {
  id: string;
  title: string;
  authors: string;
  venue: string;
  year: number;
  field: string;
  repositoryUrl: string;
  confidenceScore: number;
  reproducibilityScore: number;
  status: "verified" | "review" | "running";
  updatedAt: string;
  claims: Claim[];
  pipeline: PipelineStage[];
}

export interface ReportManifest {
  reportId: string;
  projectId: string;
  version: string;
  generatedAt: string;
  claimCount: number;
  reproducedCount: number;
  sensitiveCount: number;
  artifactDigest: string;
  signature: string;
}
