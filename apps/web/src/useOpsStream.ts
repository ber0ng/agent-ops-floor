import { useCallback, useEffect, useReducer } from "react";
import {
    AGENTS, statusFromEvent,
    type AgentId, type AgentStatus, type Approval, type OpsEvent,
} from "@ops-floor/shared";

const agentIds = Object.keys(AGENTS) as AgentId[];

type State = {
    seen: Set<string>;
    events: OpsEvent[];
    status: Record<AgentId, AgentStatus>;
    lastMessage: Partial<Record<AgentId, string>>;
    approvals: Record<string, Approval>;
    connected: boolean;
};

type Action =
    | { type: "event"; event: OpsEvent }
    | { type: "reset" }
    | { type: "connected"; value: boolean };

const initial = (): State => ({
    seen: new Set(),
    events: [],
    status: Object.fromEntries(agentIds.map(id => [id, "idle"])) as Record<AgentId, AgentStatus>,
    lastMessage: {},
    approvals: {},
    connected: false,
});

export function describe(e: OpsEvent): string {
    switch (e.type) {
        case "task_started": return `Started: ${e.task}`;
        case "progress": return e.message;
        case "finding": return `${e.severity === "critical" ? "🔴" : e.severity === "warn" ? "🟠" : "🔵"} ${e.message}`;
        case "needs_approval": return `Needs your OK: ${e.approval.summary}`;
        case "approval_resolved": return e.status === "approved" ? "You approved" : "You rejected";
        case "task_done": return e.summary;
        case "task_failed": return `Failed: ${e.error}`;
    }
}

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "reset": return { ...initial(), connected: state.connected };
        case "connected": return { ...state, connected: action.value };
        case "event": {
            const e = action.event;
            if (state.seen.has(e.id)) return state; // SSE reconnects replay history

            const approvals = { ...state.approvals };
            if (e.type === "needs_approval") approvals[e.approval.id] = e.approval;
            if (e.type === "approval_resolved" && approvals[e.approvalId]) {
                approvals[e.approvalId] = { ...approvals[e.approvalId], status: e.status };
            }

            // An agent with anything still pending stays "waiting"
            const stillPending = Object.values(approvals)
                .some(a => a.agentId === e.agentId && a.status === "pending");
            const status = stillPending ? "waiting_approval" : statusFromEvent(e);

            return {
                ...state,
                seen: new Set(state.seen).add(e.id),
                events: [...state.events, e].slice(-200),
                status: { ...state.status, [e.agentId]: status },
                lastMessage: { ...state.lastMessage, [e.agentId]: describe(e) },
                approvals,
            };
        }
    }
}

export function useOpsStream() {
    const [state, dispatch] = useReducer(reducer, null, initial);

    useEffect(() => {
        const es = new EventSource("/api/events");
        es.onopen = () => dispatch({ type: "connected", value: true });
        es.onerror = () => dispatch({ type: "connected", value: false });
        es.onmessage = m => dispatch({ type: "event", event: JSON.parse(m.data) });
        return () => es.close();
    }, []);

    const startScenario = useCallback(async () => {
        dispatch({ type: "reset" });
        await fetch("/api/scenario/start", { method: "POST" });
    }, []);

    const decide = useCallback(async (id: string, decision: "approved" | "rejected") => {
        await fetch(`/api/approvals/${id}`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ decision }),
        });
    }, []);

    const pending = Object.values(state.approvals).filter(a => a.status === "pending");
    return { ...state, pending, startScenario, decide };
}