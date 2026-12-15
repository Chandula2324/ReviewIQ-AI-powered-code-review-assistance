import type { ReviewSeverity } from "@reviewiq/shared-types";

export interface CodeIssue {
  ruleId: string;
  message: string;
  severity: ReviewSeverity;
  filePath: string;
  lineNumber: number;
}