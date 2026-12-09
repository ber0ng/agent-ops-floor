import type { ReactElement } from "react";
import {
  AGENTS,
  type AgentId,
  type AgentStatus,
  type OpsEvent,
} from "@ops-floor/shared";
import {
  CABIN,
  COLS,
  DESKS,
  ROWS,
  inCabin,
  iso,
  pts,
  seat,
  up,
} from "./layout";
import { useAgentMotion } from "./motion";
import { Avatar } from "./Avatar";
import {
  Bookshelf,
  Chair,
  CoffeeCounter,
  Desk,
  FilingCabinet,
  FloorDecor,
  FloorLamp,
  Plant,
  ServerRack,
  Sofa,
  Walls,
} from "./Furniture";

const STATUS_COLOR: Record<AgentStatus, string> = {
  idle: "#6b7280",
  working: "#3b82f6",
  waiting_approval: "#f59e0b",
  done: "#22c55e",
  failed: "#ef4444",
};

const cabin = () => {
  const { x, y, w, d, h } = CABIN;
  return {
    A: iso(x, y),
    B: iso(x + w, y),
    C: iso(x + w, y + d),
    D: iso(x, y + d),
    h,
  };
};

function CabinBack() {
  const { A, B, D, h } = cabin();
  return (
    <g className="glass">
      <polygon points={pts(A, B, up(B, h), up(A, h))} />
      <polygon points={pts(A, D, up(D, h), up(A, h))} />
    </g>
  );
}

function CabinFront() {
  const { B, C, D, h } = cabin();
  return (
    <g className="glass front">
      <polygon points={pts(D, C, up(C, h), up(D, h))} />
      <polygon points={pts(C, B, up(B, h), up(C, h))} />
    </g>
  );
}

type FigureProps = {
  id: AgentId;
  status: AgentStatus;
  message?: string;
  x: number;
  y: number;
  walking: boolean;
  selected: boolean;
  onSelect: (id: AgentId) => void;
};

/** The person: drawn in depth order with the furniture. */
function AgentFigure({
  id,
  status,
  message,
  x,
  y,
  walking,
  selected,
  onSelect,
}: FigureProps) {
  const [px, py] = iso(x, y);
  return (
    <g
      className={`agent status-${status}${walking ? " walking" : ""}`}
      transform={`translate(${px},${py})`}
      onClick={() => onSelect(id)}
    >
      <title>{message ?? AGENTS[id].name}</title>
      <ellipse rx={12} ry={6} fill="rgba(0,0,0,.35)" />
      <ellipse
        className="status-ring"
        rx={14}
        ry={7}
        fill="none"
        stroke={STATUS_COLOR[status]}
        strokeWidth={2.5}
      />
      {selected && (
        <ellipse rx={18} ry={9} fill="none" stroke="#fff" strokeWidth={1.5} />
      )}
      <g className="figure">
        <Avatar id={id} status={status} />
      </g>
    </g>
  );
}

/** Name tag + approval marker: drawn on top of everything so desks never hide them. */
function AgentTag({
  id,
  status,
  x,
  y,
  selected,
  onSelect,
}: Omit<FigureProps, "message" | "walking">) {
  const [px, py] = iso(x, y);
  const name = AGENTS[id].name;
  const half = name.length * 3.1;
  return (
    <g
      className={`agent status-${status}`}
      transform={`translate(${px},${py})`}
      onClick={() => onSelect(id)}
    >
      {selected && (
        <rect
          x={-half - 13}
          y={9.5}
          width={2 * half + 20}
          height={14}
          rx={7}
          fill="rgba(59,130,246,.35)"
          stroke="#93c5fd"
        />
      )}
      <circle
        className="status-ring"
        cx={-half - 6}
        cy={16.5}
        r={3.5}
        fill={STATUS_COLOR[status]}
      />
      <text y={20} textAnchor="middle" className="label">
        {name}
      </text>
      {status === "waiting_approval" && (
        <g className="marker">
          <circle cy={-58} r={9} fill="#f59e0b" />
          <text
            y={-54}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="#111"
          >
            !
          </text>
        </g>
      )}
    </g>
  );
}

type OfficeProps = {
  status: Record<AgentId, AgentStatus>;
  lastMessage: Partial<Record<AgentId, string>>;
  events: OpsEvent[];
  selected: AgentId | null;
  onSelect: (id: AgentId) => void;
};

type Item = { depth: number; key: string; el: ReactElement };

// Static furniture; depth = x + y of the item's center (painter's order)
const FURNITURE: Item[] = [
  { depth: 0.9, key: "plant-corner", el: <Plant x={0.25} y={0.25} /> },
  { depth: 5.6, key: "plant-window", el: <Plant x={5.15} y={0.2} /> },
  { depth: 11.2, key: "bookshelf", el: <Bookshelf x={10.2} y={0.05} /> },
  { depth: 5.4, key: "server-rack", el: <ServerRack x={0.05} y={4.6} /> },
  { depth: 2.9, key: "plant-cabin", el: <Plant x={1.25} y={1.25} /> },
  { depth: 6.0, key: "filing", el: <FilingCabinet x={4.4} y={1.15} /> },
  { depth: 20.0, key: "coffee", el: <CoffeeCounter x={11.2} y={8.0} /> },
  { depth: 16.2, key: "plant-lounge", el: <Plant x={6.3} y={9.35} /> },
  { depth: 21.1, key: "lamp", el: <FloorLamp x={11.55} y={9.55} /> },
  { depth: 7, key: "cabin-front", el: <CabinFront /> },
  // Sofa is drawn last so it covers the agents' legs (looks like they're sitting)
  { depth: 99, key: "sofa", el: <Sofa /> },
];

export function Office({
  status,
  lastMessage,
  events,
  selected,
  onSelect,
}: OfficeProps) {
  const { pos, moving } = useAgentMotion(events);
  const ids = Object.keys(AGENTS) as AgentId[];

  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      // Wood planks, carpet inside the cabin
      const fill = inCabin(x, y)
        ? "#22303f"
        : (x + y) % 2
          ? "#3a2e25"
          : "#3e3128";
      tiles.push(
        <polygon
          key={`${x}-${y}`}
          fill={fill}
          stroke={inCabin(x, y) ? "#1c2834" : "#2c231c"}
          points={pts(
            iso(x, y),
            iso(x + 1, y),
            iso(x + 1, y + 1),
            iso(x, y + 1),
          )}
        />,
      );
    }
  }

  const items: Item[] = [
    ...FURNITURE,
    ...ids.map((id) => ({
      depth: DESKS[id].x + DESKS[id].y + 1.5,
      key: `desk-${id}`,
      el: (
        <Desk
          x={DESKS[id].x}
          y={DESKS[id].y}
          executive={id === "ops-lead"}
          screen={status[id] === "working" ? STATUS_COLOR.working : null}
        />
      ),
    })),
    ...ids.map((id) => {
      const s = seat(id);
      return {
        depth: s.x + s.y - 0.2,
        key: `chair-${id}`,
        el: (
          <Chair
            x={s.x}
            y={s.y}
            color={id === "ops-lead" ? "#7f1d1d" : "#334155"}
          />
        ),
      };
    }),
    ...ids.map((id) => ({
      depth: pos[id].x + pos[id].y,
      key: `agent-${id}`,
      el: (
        <AgentFigure
          id={id}
          status={status[id]}
          message={lastMessage[id]}
          x={pos[id].x}
          y={pos[id].y}
          walking={moving[id]}
          selected={selected === id}
          onSelect={onSelect}
        />
      ),
    })),
  ];
  items.sort((a, b) => a.depth - b.depth);

  return (
    <svg
      className="office"
      viewBox="-330 -70 724 450"
      preserveAspectRatio="xMidYMid meet"
    >
      <Walls />
      {tiles}
      <FloorDecor />
      <CabinBack />
      {items.map((i) => (
        <g key={i.key}>{i.el}</g>
      ))}
      {ids.map((id) => (
        <AgentTag
          key={`tag-${id}`}
          id={id}
          status={status[id]}
          x={pos[id].x}
          y={pos[id].y}
          selected={selected === id}
          onSelect={onSelect}
        />
      ))}
    </svg>
  );
}
