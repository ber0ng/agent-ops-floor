import type { AgentId, AgentStatus } from "@ops-floor/shared";
import { LOOKS, type Look } from "./avatars";

// Local coordinates: feet at (0,0), head centered at (0,-33), radius 7.5.
const HEAD_Y = -33;
const INK = "#1f2937";

function HairBack({ look }: { look: Look }) {
  if (look.hairStyle !== "long") return null;
  return (
    <path
      d="M-8.6,-33 A8.6,8.6 0 0 1 8.6,-33 L8.8,-21 Q0,-18.5 -8.8,-21 Z"
      fill={look.hair}
    />
  );
}

function HairFront({ look }: { look: Look }) {
  const cap = (
    <path
      d="M-7.8,-32 A7.8,7.8 0 0 1 7.8,-32 Q4,-36.5 0,-35.5 Q-4,-35 -7.8,-32 Z"
      fill={look.hair}
    />
  );
  switch (look.hairStyle) {
    case "buzz":
      return (
        <path
          d="M-7.6,-33 A7.6,7.6 0 0 1 7.6,-33 Q0,-37.5 -7.6,-33 Z"
          fill={look.hair}
        />
      );
    case "curly":
      return (
        <g fill={look.hair}>
          {cap}
          {[
            [-6.5, -35.5],
            [-3.5, -39.5],
            [0.5, -40.8],
            [4.5, -39],
            [7, -35],
          ].map(([cx, cy]) => (
            <circle key={`${cx}`} cx={cx} cy={cy} r={3.6} />
          ))}
        </g>
      );
    case "bun":
      return (
        <g fill={look.hair}>
          <circle cy={-42.5} r={3.6} />
          {cap}
        </g>
      );
    default: // short, long
      return cap;
  }
}

function Face({ status, glasses }: { status: AgentStatus; glasses?: boolean }) {
  const mouth =
    status === "failed"
      ? "M-2,-28.6 Q0,-30.2 2,-28.6" // frown
      : status === "done"
        ? "M-2.6,-29.8 Q0,-27 2.6,-29.8" // big smile
        : "M-1.8,-29.4 Q0,-28.3 1.8,-29.4"; // calm
  return (
    <g>
      <circle cx={-2.7} cy={HEAD_Y} r={1} fill={INK} />
      <circle cx={2.7} cy={HEAD_Y} r={1} fill={INK} />
      {status === "waiting_approval" ? (
        <ellipse cy={-29.2} rx={1.1} ry={1.3} fill={INK} />
      ) : (
        <path d={mouth} fill="none" stroke={INK} strokeWidth={0.9} strokeLinecap="round" />
      )}
      <circle cx={-4.6} cy={-30.6} r={1.2} fill="#f87171" opacity={0.35} />
      <circle cx={4.6} cy={-30.6} r={1.2} fill="#f87171" opacity={0.35} />
      {glasses && (
        <g fill="none" stroke={INK} strokeWidth={0.8}>
          <circle cx={-2.7} cy={HEAD_Y} r={2.3} />
          <circle cx={2.7} cy={HEAD_Y} r={2.3} />
          <line x1={-0.4} y1={HEAD_Y} x2={0.4} y2={HEAD_Y} />
        </g>
      )}
    </g>
  );
}

function HatLayer({ look }: { look: Look }) {
  const c = look.hatColor ?? INK;
  switch (look.hat) {
    case "cap":
      return (
        <g fill={c}>
          <path d="M-7.9,-34.5 A7.9,7.9 0 0 1 7.9,-34.5 Z" />
          <rect x={-8} y={-35.2} width={18.5} height={1.8} rx={0.9} />
          <circle cy={-38.5} r={1.3} fill={look.accent} />
        </g>
      );
    case "fedora":
      return (
        <g fill={c}>
          <path d="M-6,-37.5 L-5,-44.5 Q0,-46.5 5,-44.5 L6,-37.5 Z" />
          <rect x={-6} y={-40} width={12} height={1.8} fill={look.accent} />
          <ellipse cy={-37.5} rx={11} ry={2.2} />
        </g>
      );
    case "headset":
      return (
        <g>
          <path
            d="M-8.3,-33 A8.3,8.3 0 0 1 8.3,-33"
            fill="none"
            stroke={c}
            strokeWidth={1.4}
          />
          <rect x={-9.8} y={-35.5} width={3} height={5} rx={1.2} fill={c} />
          <rect x={6.8} y={-35.5} width={3} height={5} rx={1.2} fill={c} />
          <path
            d="M-8.3,-31 Q-7,-27.5 -3,-28.2"
            fill="none"
            stroke={c}
            strokeWidth={0.9}
          />
          <circle cx={-3} cy={-28.2} r={0.9} fill="#ef4444" />
        </g>
      );
    default:
      return null;
  }
}

function OutfitDetails({ look }: { look: Look }) {
  const { outfit, accent, top } = look;
  switch (outfit) {
    case "suit":
      return (
        <g>
          <polygon points="-3.5,-24 3.5,-24 0,-16" fill="#f8fafc" />
          <polygon points="-1,-23 1,-23 1.6,-15 0,-13.5 -1.6,-15" fill={accent} />
          <path d="M-3.5,-24 L-1.5,-16 M3.5,-24 L1.5,-16" stroke="#0f172a" strokeWidth={0.7} />
        </g>
      );
    case "hoodie":
      return (
        <g>
          <path d="M-6,-24.5 Q0,-21 6,-24.5" fill="none" stroke="#9a3412" strokeWidth={1.6} />
          <line x1={-1.5} y1={-23} x2={-1.5} y2={-18.5} stroke={accent} strokeWidth={0.7} />
          <line x1={1.5} y1={-23} x2={1.5} y2={-18.5} stroke={accent} strokeWidth={0.7} />
          <rect x={-4.5} y={-15} width={9} height={4} rx={1.5} fill="#c2410c" />
        </g>
      );
    case "trench":
      return (
        <g>
          <polygon points="-5,-24 0,-19 -2,-24" fill="#8a7049" />
          <polygon points="5,-24 0,-19 2,-24" fill="#8a7049" />
          <rect x={-8} y={-15.5} width={16} height={2} fill={accent} />
          <rect x={-1.2} y={-16} width={2.4} height={3} fill="#d4af37" />
          {/* coat tails over the legs */}
          <path d="M-8,-10 L-8.6,-5 L-1,-5 L0,-10 Z M8,-10 L8.6,-5 L1,-5 L0,-10 Z" fill={top} />
        </g>
      );
    case "cardigan":
      return (
        <g>
          <polygon points="-3,-24 3,-24 0,-12" fill={accent} />
          <polygon points="-3,-24 -1,-24 -2,-21.5" fill="#e2e8f0" />
          <polygon points="3,-24 1,-24 2,-21.5" fill="#e2e8f0" />
          {[-19, -16, -13].map((cy) => (
            <circle key={cy} cx={1.6} cy={cy} r={0.6} fill="#f8fafc" />
          ))}
        </g>
      );
    case "uniform":
      return (
        <g>
          <rect x={-8} y={-24} width={3} height={1.6} fill={accent} />
          <rect x={5} y={-24} width={3} height={1.6} fill={accent} />
          <path d="M-4.5,-21 l1.2,2.4 2.4,0.3 -1.8,1.6 0.5,2.4 -2.3,-1.2 -2.3,1.2 0.5,-2.4 -1.8,-1.6 2.4,-0.3 Z" fill={accent} />
          <rect x={-8} y={-10.5} width={16} height={1.8} fill="#0b0d12" />
          <rect x={-1} y={-10.8} width={2} height={2.4} fill={accent} />
        </g>
      );
    case "sweater":
      return (
        <g>
          <rect x={-8} y={-19} width={16} height={2.4} fill={accent} />
          <rect x={-8} y={-15.5} width={16} height={1.2} fill={accent} />
          <path d="M-3.5,-24 Q0,-21.5 3.5,-24" fill="none" stroke={accent} strokeWidth={1.2} />
        </g>
      );
  }
}

export function Avatar({ id, status }: { id: AgentId; status: AgentStatus }) {
  const look = LOOKS[id];
  return (
    <g>
      {/* legs + shoes */}
      <rect x={-5.8} y={-10} width={5} height={9.5} rx={1.5} fill={look.pants} />
      <rect x={0.8} y={-10} width={5} height={9.5} rx={1.5} fill={look.pants} />
      <ellipse cx={-3.4} cy={-0.3} rx={3.2} ry={1.6} fill={look.shoes} />
      <ellipse cx={3.4} cy={-0.3} rx={3.2} ry={1.6} fill={look.shoes} />

      <HairBack look={look} />

      {/* arms */}
      <rect x={-11} y={-23} width={3.4} height={12.5} rx={1.7} fill={look.top} />
      <rect x={7.6} y={-23} width={3.4} height={12.5} rx={1.7} fill={look.top} />
      <circle cx={-9.3} cy={-10} r={1.9} fill={look.skin} />
      <circle cx={9.3} cy={-10} r={1.9} fill={look.skin} />

      {/* torso */}
      <rect x={-8} y={-25} width={16} height={16} rx={5} fill={look.top} />
      <OutfitDetails look={look} />

      {/* head */}
      <circle cy={HEAD_Y} r={7.5} fill={look.skin} />
      <Face status={status} glasses={look.glasses} />
      <HairFront look={look} />
      <HatLayer look={look} />
    </g>
  );
}
