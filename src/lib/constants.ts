export const ANOMALY_CATEGORIES = [
  "order anomaly",
  "supplier anomaly",
  "shipping anomaly",
  "inventory anomaly",
  "finance anomaly",
  "communication anomaly",
] as const;

export const ANOMALY_SEVERITIES = ["low", "medium", "high", "critical"] as const;

export const ANOMALY_STATUSES = [
  "open",
  "investigating",
  "resolved",
  "closed",
] as const;

export const DISCREPANCY_TYPES = [
  "supplier overcharge",
  "shipping cost mismatch",
  "packaging cost mismatch",
  "ERP cost error",
  "duplicate charge",
  "missing cost record",
  "billing error",
] as const;

export const DISCREPANCY_STATUSES = [
  "open",
  "under review",
  "recovered",
  "written off",
  "closed",
] as const;

export type AnomalyCategory = (typeof ANOMALY_CATEGORIES)[number];
export type AnomalySeverity = (typeof ANOMALY_SEVERITIES)[number];
export type AnomalyStatus = (typeof ANOMALY_STATUSES)[number];
export type DiscrepancyType = (typeof DISCREPANCY_TYPES)[number];
export type DiscrepancyStatus = (typeof DISCREPANCY_STATUSES)[number];
