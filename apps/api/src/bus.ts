import { EventEmitter } from "node:events";
import { randomUUID } from "node:crypto";
import type { AgentId, OpsEvent } from "@ops-floor/shared";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type EventPayload = DistributiveOmit<OpsEvent, "id" | "ts" | "agentId">;

const emitter = new EventEmitter();
let history: OpsEvent[] = [];

export function emit(agentId: AgentId, payload: EventPayload): OpsEvent {
    const event = { id: randomUUID(), ts: new Date().toISOString(), agentId, ...payload } as OpsEvent;
    history.push(event);
    if (history.length > 500) history.shift();
    emitter.emit("event", event);
    return event;
}

export function subscribe(fn: (e: OpsEvent) => void) {
    emitter.on("event", fn);
    return () => emitter.off("event", fn);
}

export const getHistory = () => [...history];
export const resetHistory = () => { history = []; };