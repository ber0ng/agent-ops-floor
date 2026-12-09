import { AGENTS, type AgentId } from "@ops-floor/shared";

export type Pt = readonly [number, number];
export type Pos = { x: number; y: number };

const TW = 64, TH = 32;
export const iso = (x: number, y: number, z = 0): Pt => [(x - y) * (TW / 2), (x + y) * (TH / 2) - z];
export const pts = (...p: Pt[]) => p.map(([a, b]) => `${a},${b}`).join(" ");
export const up = (p: Pt, h: number): Pt => [p[0], p[1] - h];

export const COLS = 12, ROWS = 10;
export const CABIN = { x: 1, y: 1, w: 4, d: 3, h: 46 };

export const DESKS: Record<AgentId, { x: number; y: number }> = {
    "ops-lead": { x: 2, y: 2 },
    "alert-triage": { x: 6, y: 2 },
    "drift-detective": { x: 9, y: 2 },
    "cost-analyst": { x: 6, y: 5 },
    "security-officer": { x: 9, y: 5 },
    "runbook-writer": { x: 2, y: 7 },
};

const ids = Object.keys(AGENTS) as AgentId[];

// Where each agent sits: on a chair just behind its desk, so the desk hides the legs
export const seat = (id: AgentId): Pos => ({ x: DESKS[id].x + 1.3, y: DESKS[id].y - 0.1 });

// Walk around the right end of the desk instead of through it: [behind, in front]
export const deskSide = (id: AgentId): [Pos, Pos] => {
    const { x, y } = DESKS[id];
    return [{ x: x + 2.4, y: y - 0.1 }, { x: x + 2.4, y: y + 1.3 }];
};

// Spots outside the cabin, staggered so agents don't stack on each other
export const cabinDoor = (id: AgentId): Pos => ({ x: 2.2 + ids.indexOf(id) * 0.35, y: 4.5 });

// One spot on the sofa per agent
export const loungeSpot = (id: AgentId): Pos => ({ x: 7.3 + ids.indexOf(id) * 0.55, y: 9.0 });

// The corridor between the two rows of desks
export const CORRIDOR: Pos[] = [{ x: 5.5, y: 3.7 }, { x: 11, y: 3.7 }];

export const inCabin = (x: number, y: number) =>
    x >= CABIN.x && x < CABIN.x + CABIN.w && y >= CABIN.y && y < CABIN.y + CABIN.d;
export const inLounge = (x: number, y: number) => x >= 7 && y >= 8;