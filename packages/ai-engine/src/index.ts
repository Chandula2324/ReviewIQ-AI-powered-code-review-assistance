import type { ReviewSeverity } from "@reviewiq/shared-types";

export interface ReviewFinding {
  title: string;
  description: string;
  severity: ReviewSeverity;
  filePath: string;
  lineNumber: number;
  suggestion?: string;
  confidence: number;
}