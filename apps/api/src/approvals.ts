import { randomUUID } from "node:crypto";
import type { ActionKind, AgentId, Approval } from "@ops-floor/shared";

const approvals = new Map<string, Approval>();

export function createApproval(agentId: AgentId, action: ActionKind, summary: string, details?: string): Approval {
    const approval: Approval = {
        id: randomUUID(), agentId, action, summary, details,
        status: "pending", createdAt: new Date().toISOString(),
    };
    approvals.set(approval.id, approval);
    return approval;
}

export const listPending = () => [...approvals.values()].filter(a => a.status === "pending");

export function resolveApproval(id: string, status: "approved" | "rejected") {
    const a = approvals.get(id);
    if (!a || a.status !== "pending") return undefined;
    a.status = status;
    return a;
}

export const clearApprovals = () => approvals.clear();