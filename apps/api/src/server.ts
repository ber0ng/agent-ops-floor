import Fastify from "fastify";
import type { OpsEvent } from "@ops-floor/shared";
import { emit, getHistory, subscribe } from "./bus.js";
import { listPending, resolveApproval } from "./approvals.js";
import { startScenario } from "./scenario.js";

const app = Fastify({ logger: true });

app.get("/api/health", async () => ({ ok: true }));

// SSE stream: replay history, then push live events
app.get("/api/events", (req, reply) => {
    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
    });
    res.write(": connected\n\n");
    const send = (e: OpsEvent) => res.write(`data: ${JSON.stringify(e)}\n\n`);
    getHistory().forEach(send);
    const unsubscribe = subscribe(send);
    const heartbeat = setInterval(() => res.write(": ping\n\n"), 15000);
    req.raw.on("close", () => { clearInterval(heartbeat); unsubscribe(); });
});

app.get("/api/approvals", async () => listPending());

app.post<{ Params: { id: string }; Body: { decision?: string } }>("/api/approvals/:id", async (req, reply) => {
    const decision = req.body?.decision;
    if (decision !== "approved" && decision !== "rejected") {
        return reply.code(400).send({ error: "decision must be 'approved' or 'rejected'" });
    }
    const a = resolveApproval(req.params.id, decision);
    if (!a) return reply.code(404).send({ error: "No pending approval with that id" });

    emit(a.agentId, { type: "approval_resolved", approvalId: a.id, status: decision });
    if (decision === "approved") {
        // Phase 5 swaps this for a real GitHub Actions workflow_dispatch
        setTimeout(() => emit(a.agentId, { type: "progress", message: `Dispatched ${a.action} workflow (simulated)` }), 1500);
        setTimeout(() => emit(a.agentId, { type: "task_done", summary: `Done: ${a.summary}` }), 4000);
    } else {
        setTimeout(() => emit(a.agentId, { type: "task_done", summary: `Skipped: ${a.summary}` }), 1000);
    }
    return a;
});

app.post("/api/scenario/start", async () => {
    startScenario();
    return { started: true };
});

await app.listen({ port: Number(process.env.PORT ?? 3001), host: "0.0.0.0" });