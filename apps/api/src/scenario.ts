import type { ActionKind, AgentId } from "@ops-floor/shared";
import { emit, resetHistory } from "./bus.js";
import { clearApprovals, createApproval } from "./approvals.js";

function ask(agentId: AgentId, action: ActionKind, summary: string, details: string) {
    emit(agentId, { type: "needs_approval", approval: createApproval(agentId, action, summary, details) });
}

const steps: { at: number; run: () => void }[] = [
    { at: 0, run: () => emit("ops-lead", { type: "task_started", task: "Daily estate check: cost, drift, security" }) },
    { at: 1500, run: () => emit("ops-lead", { type: "progress", message: "Assigned work to Cost Analyst, Drift Detective and Security Officer" }) },
    { at: 2000, run: () => emit("cost-analyst", { type: "task_started", task: "Review App Service Plan sizing" }) },
    { at: 2500, run: () => emit("drift-detective", { type: "task_started", task: "Compare live resources with Terraform state" }) },
    { at: 3000, run: () => emit("security-officer", { type: "task_started", task: "Scan Key Vault usage and app settings" }) },
    { at: 5000, run: () => emit("cost-analyst", { type: "finding", severity: "warn", message: "asp-demo-shared is P1v3 but averaged 6% CPU over 14 days" }) },
    { at: 6000, run: () => emit("security-officer", { type: "finding", severity: "critical", message: "ca-demo-api has a DB connection string in plain env vars" }) },
    { at: 7000, run: () => emit("drift-detective", { type: "finding", severity: "warn", message: "Tag 'owner' on rg-ops-demo was changed in the portal" }) },
    { at: 8000, run: () => ask("cost-analyst", "terraform_apply", "Downsize asp-demo-shared from P1v3 to B1", "14-day avg CPU 6%, memory 22%. Plan: 1 to change, 0 to add, 0 to destroy.") },
    { at: 9000, run: () => emit("security-officer", { type: "task_done", summary: "1 critical finding. Move the connection string to Key Vault." }) },
    { at: 10000, run: () => ask("drift-detective", "terraform_apply", "Re-apply Terraform to restore tags on rg-ops-demo", "Drift: tags.owner 'vern' -> 'test'. Plan: 1 to change.") },
    { at: 12000, run: () => emit("alert-triage", { type: "task_started", task: "Investigate 5xx alert on ca-demo-api" }) },
    { at: 14000, run: () => emit("alert-triage", { type: "finding", severity: "critical", message: "Replica memory at 97%, OOM restarts in the last 30 min" }) },
    { at: 15000, run: () => ask("alert-triage", "restart_container_app", "Restart the active revision of ca-demo-api", "Memory 97%, 5xx rate 12%. Restart clears it while we investigate the leak.") },
    { at: 16000, run: () => emit("runbook-writer", { type: "task_started", task: "Draft runbook: ca-demo-api memory alert" }) },
    { at: 20000, run: () => emit("runbook-writer", { type: "task_done", summary: "Runbook draft ready: ca-demo-api memory alert" }) },
    { at: 21000, run: () => emit("ops-lead", { type: "task_done", summary: "Estate check done. Anything that needs your OK is on the floor." }) },
];

let timers: NodeJS.Timeout[] = [];

export function startScenario() {
    timers.forEach(clearTimeout);
    resetHistory();
    clearApprovals();
    timers = steps.map(s => setTimeout(s.run, s.at));
}