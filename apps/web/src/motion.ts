import { useEffect, useRef, useState } from "react";
import { AGENTS, type AgentId, type OpsEvent } from "@ops-floor/shared";
import { CORRIDOR, cabinDoor, deskSide, loungeSpot, seat, type Pos } from "./layout";

const ids = Object.keys(AGENTS) as AgentId[];
const SPEED = 2.5; // tiles per second

// Which event sends an agent where
function route(e: OpsEvent): Pos[] | null {
    const id = e.agentId;
    const home = seat(id);
    switch (e.type) {
        case "task_started":
            return id === "ops-lead" ? [home] : [cabinDoor(id), home];   // get briefed, then go to desk
        case "progress":
            return id === "ops-lead"
                ? [cabinDoor(id), ...CORRIDOR, CORRIDOR[0], cabinDoor(id), home] // lead does rounds
                : null;
        case "needs_approval":
            return [home];                                                  // wait at desk for you
        case "task_done":
            return [loungeSpot(id)];                                        // coffee break
        default:
            return null;
    }
}

const near = (a: Pos, b: Pos) => Math.hypot(a.x - b.x, a.y - b.y) < 0.05;

// Insert side-of-desk waypoints whenever a path leaves or enters the seat
function aroundDesk(id: AgentId, from: Pos, path: Pos[]): Pos[] {
    const home = seat(id);
    const [behind, front] = deskSide(id);
    const out: Pos[] = [];
    let cur = from;
    for (const p of path) {
        if (near(cur, home) && !near(p, home)) out.push(behind, front);
        if (near(p, home) && !near(cur, home)) out.push(front, behind);
        out.push(p);
        cur = p;
    }
    return out;
}

type Frame ={ pos: Record<AgentId, Pos>; moving: Record<AgentId, boolean> };

const atDesks = (): Frame => ({
    pos: Object.fromEntries(ids.map(id => [id, seat(id)])) as Record<AgentId, Pos>,
    moving: Object.fromEntries(ids.map(id => [id, false])) as Record<AgentId, boolean>,
});

export function useAgentMotion(events: OpsEvent[]) {
    const [frame, setFrame] = useState(atDesks);
    const pos = useRef(frame.pos);
    const queues = useRef<Partial<Record<AgentId, Pos[]>>>({});
    const handled = useRef(new Set<string>());

    // New events -> new routes
    useEffect(() => {
        if (events.length === 0 && handled.current.size > 0) {
            // Scenario restarted: everyone back to their desks
            handled.current.clear();
            ids.forEach(id => { queues.current[id] = aroundDesk(id, pos.current[id], [seat(id)]); });
            return;
        }
        for (const e of events) {
            if (handled.current.has(e.id)) continue;
            handled.current.add(e.id);
            const path = route(e);
            if (path) queues.current[e.agentId] = aroundDesk(e.agentId, pos.current[e.agentId], path);
        }
    }, [events]);

    // Animation loop
    useEffect(() => {
        let raf = 0;
        let last = performance.now();

        const tick = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;
            let changed = false;
            const next = { ...pos.current };

            for (const id of ids) {
                const q = queues.current[id];
                if (!q?.length) continue;
                const target = q[0];
                const cur = next[id];
                const dx = target.x - cur.x, dy = target.y - cur.y;
                const dist = Math.hypot(dx, dy);
                const step = SPEED * dt;
                if (dist <= step) {
                    next[id] = target;
                    q.shift();
                } else {
                    next[id] = { x: cur.x + (dx / dist) * step, y: cur.y + (dy / dist) * step };
                }
                changed = true;
            }

            if (changed) {
                pos.current = next;
                const moving = Object.fromEntries(
                    ids.map(id => [id, !!queues.current[id]?.length]),
                ) as Record<AgentId, boolean>;
                setFrame({ pos: next, moving });
            }
            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);

    return frame;
}