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
  inLounge,
  iso,
  pts,
  up,
} from "./layout";
import { useAgentMotion } from "./motion";

const STATUS_COLOR: Record<AgentStatus, string> = {
  idle: "#6b7280",
  working: "#3b82f6",
  waiting_approval: "#f59e0b",
  done: "#22c55e",
  failed: "#ef4444",
};

type BoxProps = {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  top: string;
  left: string;
  right: string;
};

function IsoBox({ x, y, w, d, h, z = 0, top, left, right }: BoxProps) {
  const A = iso(x, y, z),
    B = iso(x + w, y, z),
    C = iso(x + w, y + d, z),
    D = iso(x, y + d, z);
  return (
    <g>
      <polygon points={pts(D, C, up(C, h), up(D, h))} fill={left} />
      <polygon points={pts(C, B, up(B, h), up(C, h))} fill={right} />
      <polygon
        points={pts(up(A, h), up(B, h), up(C, h), up(D, h))}
        fill={top}
      />
    </g>
  );
}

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

function Desk({ id, status }: { id: AgentId; status: AgentStatus }) {
  const { x, y } = DESKS[id];
  return (
    <g>
      <IsoBox
        x={x}
        y={y}
        w={2}
        d={1}
        h={14}
        top="#8b6b4a"
        left="#5c4630"
        right="#6e5439"
      />
      <IsoBox
        x={x + 0.7}
        y={y + 0.2}
        w={0.6}
        d={0.12}
        h={16}
        z={14}
        top="#111827"
        left="#1f2937"
        right={status === "working" ? STATUS_COLOR.working : "#1f2937"}
      />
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
      {selected && (
        <ellipse rx={18} ry={9} fill="none" stroke="#fff" strokeWidth={1.5} />
      )}
      <g className="figure">
        <rect
          className="body"
          x={-8}
          y={-26}
          width={16}
          height={22}
          rx={6}
          fill={STATUS_COLOR[status]}
        />
        <circle cy={-32} r={7} fill="#f1d3b3" />
      </g>
      {status === "waiting_approval" && (
        <g className="marker">
          <circle cy={-56} r={9} fill="#f59e0b" />
          <text
            y={-52}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="#111"
          >
            !
          </text>
        </g>
      )}
      <text y={20} textAnchor="middle" className="label">
        {AGENTS[id].name}
      </text>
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
      const fill = inCabin(x, y)
        ? "#24313f"
        : inLounge(x, y)
          ? "#272233"
          : (x + y) % 2
            ? "#1a1f29"
            : "#1d2330";
      tiles.push(
        <polygon
          key={`${x}-${y}`}
          fill={fill}
          stroke="#0f1218"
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

  // Everything that can overlap, sorted far-to-near (painter's order)
  const items: { depth: number; key: string; el: ReactElement }[] = [
    ...ids.map((id) => ({
      depth: DESKS[id].x + DESKS[id].y + 1.5,
      key: `desk-${id}`,
      el: <Desk id={id} status={status[id]} />,
    })),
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
    { depth: 7, key: "cabin-front", el: <CabinFront /> },
    {
      depth: 19,
      key: "coffee",
      el: (
        <IsoBox
          x={11.1}
          y={7.2}
          w={0.7}
          d={0.7}
          h={26}
          top="#9ca3af"
          left="#4b5563"
          right="#6b7280"
        />
      ),
    },
    // Sofa is drawn last so it covers the agents' legs (looks like they're sitting)
    {
      depth: 99,
      key: "sofa",
      el: (
        <IsoBox
          x={7}
          y={9.2}
          w={3.5}
          d={0.6}
          h={14}
          top="#7c3aed"
          left="#5b21b6"
          right="#6d28d9"
        />
      ),
    },
  ];
  items.sort((a, b) => a.depth - b.depth);

  return (
    <svg
      className="office"
      viewBox="-330 -70 724 450"
      preserveAspectRatio="xMidYMid meet"
    >
      {tiles}
      <CabinBack />
      {items.map((i) => (
        <g key={i.key}>{i.el}</g>
      ))}
    </svg>
  );
}
