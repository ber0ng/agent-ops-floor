import { COLS, ROWS, iso, pts, up, type Pt } from "./layout";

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

export function IsoBox({ x, y, w, d, h, z = 0, top, left, right }: BoxProps) {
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

// Points on the two back walls (plane y=0 and plane x=0)
const onBackWall = (x: number, z: number): Pt => iso(x, 0, z);
const onSideWall = (y: number, z: number): Pt => iso(0, y, z);
// SVG transforms that lay flat content onto each wall
const backWallTf = ([e, f]: Pt) => `matrix(1,0.5,0,1,${e},${f})`;
const sideWallTf = ([e, f]: Pt) => `matrix(1,-0.5,0,1,${e},${f})`;

const WALL_H = 58;

function Window({ x0, x1 }: { x0: number; x1: number }) {
  const z0 = 16,
    z1 = 46,
    xm = (x0 + x1) / 2,
    zm = (z0 + z1) / 2,
    w = x1 - x0;
  const skyline: [number, number, number][] = [
    [0.04, 0.3, 11],
    [0.32, 0.52, 18],
    [0.55, 0.72, 8],
    [0.75, 0.96, 14],
  ];
  return (
    <g>
      <polygon
        points={pts(
          onBackWall(x0, z0),
          onBackWall(x1, z0),
          onBackWall(x1, z1),
          onBackWall(x0, z1),
        )}
        fill="url(#sky)"
      />
      {skyline.map(([a, b, h]) => (
        <polygon
          key={a}
          fill="#0b1220"
          points={pts(
            onBackWall(x0 + a * w, z0),
            onBackWall(x0 + b * w, z0),
            onBackWall(x0 + b * w, z0 + h),
            onBackWall(x0 + a * w, z0 + h),
          )}
        />
      ))}
      <g stroke="#475569" strokeWidth={2} fill="none">
        <polygon
          points={pts(
            onBackWall(x0, z0),
            onBackWall(x1, z0),
            onBackWall(x1, z1),
            onBackWall(x0, z1),
          )}
        />
        <polyline points={pts(onBackWall(xm, z0), onBackWall(xm, z1))} />
        <polyline points={pts(onBackWall(x0, zm), onBackWall(x1, zm))} />
      </g>
    </g>
  );
}

function Whiteboard() {
  const y0 = 7.2,
    y1 = 9.2,
    z0 = 16,
    z1 = 44;
  const chart: [number, number][] = [
    [7.5, 22],
    [7.8, 30],
    [8.1, 26],
    [8.5, 37],
    [8.9, 33],
  ];
  return (
    <g>
      <polygon
        points={pts(
          onSideWall(y0, z0),
          onSideWall(y1, z0),
          onSideWall(y1, z1),
          onSideWall(y0, z1),
        )}
        fill="#e5e7eb"
        stroke="#94a3b8"
        strokeWidth={2}
      />
      <polyline
        points={pts(...chart.map(([y, z]) => onSideWall(y, z)))}
        fill="none"
        stroke="#2563eb"
        strokeWidth={1.5}
      />
      <polyline
        points={pts(onSideWall(7.4, 40), onSideWall(8.4, 40))}
        stroke="#ef4444"
        strokeWidth={1.5}
      />
      <polyline
        points={pts(onSideWall(7.4, 36.5), onSideWall(8.0, 36.5))}
        stroke="#64748b"
        strokeWidth={1}
      />
      <polyline
        points={pts(onSideWall(y0 + 0.1, z0 - 1), onSideWall(y1 - 0.1, z0 - 1))}
        stroke="#64748b"
        strokeWidth={2}
      />
    </g>
  );
}

function Clock() {
  return (
    <g transform={sideWallTf(onSideWall(5.9, 40))}>
      <circle r={7} fill="#f8fafc" stroke="#334155" strokeWidth={1.5} />
      <line y2={-4.8} stroke="#111827" strokeWidth={1.2} strokeLinecap="round" />
      <line x2={3.4} stroke="#111827" strokeWidth={1.2} strokeLinecap="round" />
    </g>
  );
}

function Poster() {
  const y0 = 1.6,
    y1 = 2.8,
    z0 = 20,
    z1 = 42;
  return (
    <g>
      <polygon
        points={pts(
          onSideWall(y0, z0),
          onSideWall(y1, z0),
          onSideWall(y1, z1),
          onSideWall(y0, z1),
        )}
        fill="#1e1b4b"
        stroke="#a78bfa"
        strokeWidth={1.5}
      />
      <polygon
        points={pts(
          onSideWall(y1 - 0.15, z0 + 3),
          onSideWall((y0 + y1) / 2, z0 + 13),
          onSideWall(y0 + 0.15, z0 + 3),
        )}
        fill="#a78bfa"
      />
      <text
        transform={sideWallTf(onSideWall(y1 - 0.12, z1 - 5))}
        fontSize={5.5}
        fontWeight={800}
        fill="#ede9fe"
      >
        SHIP IT
      </text>
    </g>
  );
}

export function Walls() {
  const left = [onSideWall(0, 0), onSideWall(ROWS, 0)];
  const back = [onBackWall(0, 0), onBackWall(COLS, 0)];
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f2a4a" />
          <stop offset="1" stopColor="#3b6ea5" />
        </linearGradient>
      </defs>
      {/* side wall (x = 0) */}
      <polygon
        points={pts(left[0], left[1], up(left[1], WALL_H), up(left[0], WALL_H))}
        fill="#262e3d"
      />
      <polygon
        points={pts(left[0], left[1], up(left[1], 5), up(left[0], 5))}
        fill="#1a202b"
      />
      {/* back wall (y = 0) */}
      <polygon
        points={pts(back[0], back[1], up(back[1], WALL_H), up(back[0], WALL_H))}
        fill="#2e3748"
      />
      <polygon
        points={pts(back[0], back[1], up(back[1], 5), up(back[0], 5))}
        fill="#1f2633"
      />
      <polyline
        points={pts(up(left[1], WALL_H), up(left[0], WALL_H), up(back[1], WALL_H))}
        fill="none"
        stroke="#3b4557"
        strokeWidth={3}
      />

      <Window x0={2} x1={3.6} />
      <Window x0={5.6} x1={7.2} />
      <Window x0={8.2} x1={9.8} />
      <text
        transform={backWallTf(onBackWall(3.8, 30))}
        fontSize={8}
        fontWeight={800}
        letterSpacing={0.5}
        fill="#93c5fd"
      >
        OPS FLOOR
      </text>
      <Poster />
      <Clock />
      <Whiteboard />
    </g>
  );
}

const floorQuad = (x0: number, y0: number, x1: number, y1: number) =>
  pts(iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1));

export function FloorDecor() {
  return (
    <g>
      {/* lounge rug */}
      <polygon
        points={floorQuad(6.8, 8.1, 11.0, 9.95)}
        fill="#3b2f4f"
        stroke="#5b4b75"
        strokeWidth={2}
      />
      <polygon
        points={floorQuad(7.0, 8.3, 10.8, 9.75)}
        fill="none"
        stroke="#6d5a8c"
        strokeDasharray="4 3"
      />
      {/* cabin rug */}
      <polygon
        points={floorQuad(1.4, 1.3, 4.6, 3.7)}
        fill="#1e3a5f"
        stroke="#2b4c75"
        strokeWidth={2}
      />
      {/* floor lamp glow */}
      <ellipse
        cx={iso(11.55, 9.55)[0]}
        cy={iso(11.55, 9.55)[1]}
        rx={40}
        ry={20}
        fill="rgba(251,191,36,.07)"
      />
    </g>
  );
}

type DeskProps = {
  x: number;
  y: number;
  screen: string | null; // screen color when on
  executive?: boolean;
};

export function Desk({ x, y, screen, executive }: DeskProps) {
  const wood = executive
    ? { top: "#6b2f22", left: "#45190f", right: "#57241a" }
    : { top: "#8b6b4a", left: "#5c4630", right: "#6e5439" };
  return (
    <g>
      <IsoBox x={x} y={y} w={2} d={1} h={14} {...wood} />
      {/* monitor, turned towards the person sitting behind the desk */}
      <IsoBox x={x + 0.42} y={y + 0.32} w={0.08} d={0.08} h={4} z={14} top="#111827" left="#111827" right="#1f2937" />
      <IsoBox
        x={x + 0.38}
        y={y + 0.05}
        w={0.1}
        d={0.7}
        h={15}
        z={18}
        top="#111827"
        left="#1f2937"
        right={screen ?? "#0f172a"}
      />
      {/* keyboard */}
      <IsoBox x={x + 0.9} y={y + 0.12} w={0.55} d={0.22} h={1.5} z={14} top="#e5e7eb" left="#9ca3af" right="#cbd5e1" />
      {/* papers */}
      <IsoBox x={x + 0.9} y={y + 0.6} w={0.4} d={0.3} h={0.8} z={14} top="#f8fafc" left="#cbd5e1" right="#e2e8f0" />
      {/* mug */}
      <IsoBox x={x + 1.7} y={y + 0.2} w={0.14} d={0.14} h={5} z={14} top="#7c2d12" left="#f8fafc" right="#e2e8f0" />
      {executive && (
        // nameplate
        <IsoBox x={x + 1.45} y={y + 0.75} w={0.45} d={0.08} h={3} z={14} top="#d4af37" left="#b8962e" right="#a3842a" />
      )}
    </g>
  );
}

/** Office chair; (x, y) is where the person sits. */
export function Chair({ x, y, color }: { x: number; y: number; color: string }) {
  const [bx, by] = iso(x, y);
  const dark = "#111827";
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={9} ry={4.5} fill={dark} />
      <IsoBox x={x - 0.04} y={y - 0.04} w={0.08} d={0.08} h={8} top={dark} left={dark} right="#1f2937" />
      <IsoBox x={x - 0.3} y={y - 0.3} w={0.6} d={0.55} h={3} z={8} top={color} left={dark} right={dark} />
      <IsoBox x={x - 0.32} y={y - 0.42} w={0.64} d={0.1} h={18} z={11} top={color} left={color} right={dark} />
    </g>
  );
}

export function Plant({ x, y }: { x: number; y: number }) {
  const [cx, cy] = iso(x + 0.2, y + 0.2, 10);
  const leaves: [number, number, number, string][] = [
    [0, -6, 8, "#15803d"],
    [-6, -9, 6, "#16a34a"],
    [6, -10, 6, "#22c55e"],
    [-2, -16, 6, "#22c55e"],
    [3, -14, 5, "#4ade80"],
  ];
  return (
    <g>
      <IsoBox x={x} y={y} w={0.4} d={0.4} h={10} top="#3b2416" left="#9a5b3c" right="#b06a45" />
      {leaves.map(([dx, dy, r, c]) => (
        <circle key={`${dx},${dy}`} cx={cx + dx} cy={cy + dy} r={r} fill={c} />
      ))}
    </g>
  );
}

export function Bookshelf({ x, y }: { x: number; y: number }) {
  const w = 1.4,
    d = 0.45,
    h = 52;
  const face = y + d;
  const colors = ["#ef4444", "#3b82f6", "#eab308", "#22c55e", "#a855f7", "#f97316", "#14b8a6"];
  const books = [];
  for (let shelf = 0; shelf < 3; shelf++) {
    const z0 = 4 + shelf * 16;
    let bx = x + 0.08;
    let i = shelf * 3;
    while (bx < x + w - 0.2) {
      const bw = 0.09 + ((i * 7) % 4) * 0.025;
      const bh = 9 + ((i * 5) % 4);
      books.push(
        <polygon
          key={`${shelf}-${i}`}
          fill={colors[i % colors.length]}
          points={pts(iso(bx, face, z0), iso(bx + bw, face, z0), iso(bx + bw, face, z0 + bh), iso(bx, face, z0 + bh))}
        />,
      );
      bx += bw + 0.02;
      i++;
    }
  }
  return (
    <g>
      <IsoBox x={x} y={y} w={w} d={d} h={h} top="#5c4630" left="#3d2e20" right="#4a3828" />
      {books}
      {[16, 32].map((z) => (
        <polyline key={z} points={pts(iso(x, face, z + 3), iso(x + w, face, z + 3))} stroke="#5c4630" strokeWidth={2} />
      ))}
    </g>
  );
}

export function ServerRack({ x, y }: { x: number; y: number }) {
  const w = 0.7,
    d = 0.8,
    h = 54;
  const face = x + w;
  const leds = [];
  for (let u = 0; u < 6; u++) {
    const z = 6 + u * 8;
    leds.push(
      <polyline key={`u${u}`} points={pts(iso(face, y + 0.05, z), iso(face, y + d - 0.05, z))} stroke="#1f2937" strokeWidth={1} />,
    );
    for (let i = 0; i < 3; i++) {
      const [cx, cy] = iso(face, y + 0.15 + i * 0.12, z + 4);
      leds.push(
        <circle
          key={`l${u}-${i}`}
          className="led"
          cx={cx}
          cy={cy}
          r={1.1}
          fill={i === 2 && u % 3 === 0 ? "#f59e0b" : u % 2 ? "#22c55e" : "#38bdf8"}
          style={{ animationDelay: `${((u * 3 + i) * 0.37) % 1.6}s` }}
        />,
      );
    }
  }
  return (
    <g>
      <IsoBox x={x} y={y} w={w} d={d} h={h} top="#1f2937" left="#111827" right="#0b1220" />
      {leds}
    </g>
  );
}

export function FilingCabinet({ x, y }: { x: number; y: number }) {
  const face = y + 0.5;
  return (
    <g>
      <IsoBox x={x} y={y} w={0.45} d={0.5} h={24} top="#9ca3af" left="#6b7280" right="#4b5563" />
      {[8, 16].map((z) => (
        <polyline key={z} points={pts(iso(x + 0.03, face, z), iso(x + 0.42, face, z))} stroke="#374151" />
      ))}
      {[4, 12, 20].map((z) => (
        <polyline key={z} points={pts(iso(x + 0.17, face, z), iso(x + 0.28, face, z))} stroke="#e5e7eb" strokeWidth={1.5} />
      ))}
    </g>
  );
}

export function CoffeeCounter({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <IsoBox x={x} y={y} w={0.7} d={1.0} h={18} top="#d6d3d1" left="#57534e" right="#78716c" />
      <IsoBox x={x + 0.12} y={y + 0.15} w={0.45} d={0.4} h={13} z={18} top="#374151" left="#1f2937" right="#4b5563" />
      <IsoBox x={x + 0.25} y={y + 0.7} w={0.12} d={0.12} h={4} z={18} top="#78350f" left="#f8fafc" right="#e2e8f0" />
    </g>
  );
}

export function FloorLamp({ x, y }: { x: number; y: number }) {
  const [bx, by] = iso(x, y);
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={7} ry={3.5} fill="#1f2937" />
      <IsoBox x={x - 0.03} y={y - 0.03} w={0.06} d={0.06} h={42} top="#374151" left="#374151" right="#4b5563" />
      <IsoBox x={x - 0.22} y={y - 0.22} w={0.44} d={0.44} h={10} z={40} top="#fef3c7" left="#fbbf24" right="#f59e0b" />
    </g>
  );
}

export function Sofa() {
  return (
    <g>
      <IsoBox x={6.85} y={9.15} w={0.3} d={0.7} h={19} top="#7c3aed" left="#5b21b6" right="#6d28d9" />
      <IsoBox x={7} y={9.2} w={3.5} d={0.6} h={14} top="#7c3aed" left="#5b21b6" right="#6d28d9" />
      <IsoBox x={10.35} y={9.15} w={0.3} d={0.7} h={19} top="#7c3aed" left="#5b21b6" right="#6d28d9" />
    </g>
  );
}
