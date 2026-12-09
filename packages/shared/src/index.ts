// The team. Each ID maps to a desk on the floor.
export const AGENTS = {
    "ops-lead": { name: "Ops Lead", room: "cabin" },
    "alert-triage": { name: "Alert Triage", room: "floor" },
    "drift-detective": { name: "Drift Detective", room: "floor" },
    "cost-analyst": { name: "Cost Analyst", room: "floor" },
    "security-officer": { name: "Security Officer", room: "floor" },
    "runbook-writer": { name: "Runbook Writer", room: "floor" },
} as const;

export type AgentId = keyof typeof AGENTS;

// What the office draws at each desk
export type AgentStatus =
    | "idle"
    | "working"
    | "waiting_approval"
    | "done"
    | "failed";

// Changes an agent can request. They only run after you approve.
export type ActionKind =
    | "terraform_apply"
    | "restart_container_app"
    | "scale_container_app";

export interface Approval {
    id: string;
    agentId: AgentId;
    action: ActionKind;
    summary: string;           // "Scale ca-demo-api from 1 to 2 replicas"
    details?: string;          // plan output, diff, reasoning
    status: "pending" | "approved" | "rejected";
    createdAt: string;
}

// Every event on the stream has these
interface BaseEvent {
    id: string;
    ts: string;                // ISO timestamp
    agentId: AgentId;
}

export type OpsEvent =
    | (BaseEvent & { type: "task_started"; task: string })
    | (BaseEvent & { type: "progress"; message: string })
    | (BaseEvent & { type: "finding"; severity: "info" | "warn" | "critical"; message: string })
    | (BaseEvent & { type: "needs_approval"; approval: Approval })
    | (BaseEvent & { type: "approval_resolved"; approvalId: string; status: "approved" | "rejected" })
    | (BaseEvent & { type: "task_done"; summary: string })
    | (BaseEvent & { type: "task_failed"; error: string });

// Work out a desk's status from its latest event
export function statusFromEvent(e: OpsEvent): AgentStatus {
    switch (e.type) {
        case "task_started":
        case "progress":
        case "finding":
        case "approval_resolved": return "working";
        case "needs_approval": return "waiting_approval";
        case "task_done": return "done";
        case "task_failed": return "failed";
    }
}