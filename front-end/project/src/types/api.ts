export type TargetKind = "db" | "vm";
export type DbEngine = "postgres" | "mysql";
export type ScanMode = "queued" | "direct";
export type ScanStatus = "queued" | "running" | "done" | "failed";
export type TaskStatus = "pending" | "running" | "completed" | "failed";
export type FindingSeverity = "critical" | "high" | "medium" | "low" | "info";

export interface Target {
  kind: TargetKind;
  engine?: DbEngine;
  host: string;
  port?: number;
  creds?: Record<string, unknown>;
  meta?: Record<string, unknown>;
}

export interface ScanCreate {
  targets: Target[];
  mode: ScanMode;
  options?: Record<string, unknown>;
}

export interface ScanSummary {
  scan_id: string;
  status: ScanStatus;
  counts: Record<string, number>;
  metrics?: Record<string, unknown>;
}

export interface Task {
  id: string;
  checker: string;
  status: TaskStatus;
}

export interface Finding {
  id: string;
  severity: FindingSeverity;
  title: string;
}

export interface Scan {
  id: string;
  status: ScanStatus;
  mode: ScanMode;
  created_at: string;
}

export interface ScanDetail {
  scan: Scan;
  tasks: Task[];
  findings: Finding[];
  counts: Record<string, number>;
}
