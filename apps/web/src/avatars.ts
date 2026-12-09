import type { AgentId } from "@ops-floor/shared";

export type HairStyle = "short" | "curly" | "bun" | "long" | "buzz";
export type Outfit = "suit" | "hoodie" | "trench" | "cardigan" | "uniform" | "sweater";
export type Hat = "cap" | "fedora" | "headset";

export type Look = {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  outfit: Outfit;
  top: string; // main clothing color
  accent: string; // tie, stripe, badge, belt...
  pants: string;
  shoes: string;
  hat?: Hat;
  hatColor?: string;
  glasses?: boolean;
};

export const LOOKS: Record<AgentId, Look> = {
  "ops-lead": {
    skin: "#f1d3b3",
    hair: "#3b2a20",
    hairStyle: "short",
    outfit: "suit",
    top: "#1e3a5f",
    accent: "#dc2626",
    pants: "#1e293b",
    shoes: "#111827",
  },
  "alert-triage": {
    skin: "#8d5a3b",
    hair: "#111111",
    hairStyle: "curly",
    outfit: "hoodie",
    top: "#ea580c",
    accent: "#fde68a",
    pants: "#334155",
    shoes: "#f8fafc",
    hat: "headset",
    hatColor: "#1f2937",
  },
  "drift-detective": {
    skin: "#d6a77a",
    hair: "#4a3426",
    hairStyle: "short",
    outfit: "trench",
    top: "#a68a5b",
    accent: "#5c4630",
    pants: "#3f3f46",
    shoes: "#3b2a20",
    hat: "fedora",
    hatColor: "#3f3f46",
    glasses: true,
  },
  "cost-analyst": {
    skin: "#f5d0b5",
    hair: "#e7c36b",
    hairStyle: "bun",
    outfit: "cardigan",
    top: "#15803d",
    accent: "#f8fafc",
    pants: "#475569",
    shoes: "#7c2d12",
    glasses: true,
  },
  "security-officer": {
    skin: "#c68863",
    hair: "#1c1917",
    hairStyle: "buzz",
    outfit: "uniform",
    top: "#1f2937",
    accent: "#facc15",
    pants: "#111827",
    shoes: "#0b0d12",
    hat: "cap",
    hatColor: "#111827",
  },
  "runbook-writer": {
    skin: "#fbe0c8",
    hair: "#b4472b",
    hairStyle: "long",
    outfit: "sweater",
    top: "#7c3aed",
    accent: "#c4b5fd",
    pants: "#1e3a8a",
    shoes: "#78350f",
  },
};
