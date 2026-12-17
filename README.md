# Agent Ops Floor

A visual "ops floor" for a team of DevOps agents. Each agent has a desk in a small isometric office. While they work you can see who is busy, what they found, and which changes are waiting for you to approve.

Agents never change anything on their own. They raise an approval request, such as a Terraform apply or a container restart, and the action runs only after you approve it.

> **Status:** early prototype. The agents and their actions are **simulated**. A scripted scenario stands in for real agents, and approved actions only emit fake progress events. Hooking up real workflows (for example GitHub Actions `workflow_dispatch`) is planned.

## The team

| Agent            | Room  | What it does                                        |
| ---------------- | ----- | --------------------------------------------------- |
| Ops Lead         | Cabin | Coordinates the daily check and hands out work      |
| Alert Triage     | Floor | Investigates alerts (e.g. 5xx spikes, OOM restarts) |
| Drift Detective  | Floor | Compares live resources with Terraform state        |
| Cost Analyst     | Floor | Finds over-provisioned resources                    |
| Security Officer | Floor | Scans for secrets in env vars, Key Vault usage      |
| Runbook Writer   | Floor | Drafts runbooks from incidents                      |

The agent list lives in [packages/shared/src/index.ts](packages/shared/src/index.ts).

## How it works

```
┌──────────────┐   SSE /api/events    ┌──────────────────┐
│  web (React) │ ◄─────────────────── │  api (Fastify)   │
│  Vite :5173  │ ──── REST ─────────► │  :3001           │
└──────────────┘  /api/approvals/:id  │  event bus +     │
                  /api/scenario/start │  approval store  │
                                      └──────────────────┘
```

- **`apps/api`**: Fastify server. It keeps an in-memory event bus (the last 500 events) and a store of approvals, and streams events to the browser over Server-Sent Events. New clients get the history replayed first.
- **`apps/web`**: React + Vite front end. It draws the office as SVG, animates agents walking between their desks, the cabin and the lounge, and has a side panel with pending approvals and an activity feed. Click an agent to filter the feed to that agent.
- **`packages/shared`**: TypeScript types used by both sides: agents, events (`task_started`, `progress`, `finding`, `needs_approval`, `approval_resolved`, `task_done`, `task_failed`) and approvals.

In development, Vite proxies `/api` to `http://127.0.0.1:3001`, so the browser only talks to one origin.

## Prerequisites

- **Node.js 22.12+** (or 20.19+), which Vite 8 requires
- npm (comes with Node; the repo uses npm workspaces)

## Getting started

```bash
# 1. Install dependencies for all workspaces
npm install

# 2. Start the API (terminal 1)
npm run dev -w @ops-floor/api

# 3. Start the web app (terminal 2)
npm run dev -w web
```

Open http://localhost:5173 and:

1. Check that the header shows **● Live** (connected to the API).
2. Click **Run daily check**. The Ops Lead hands out work and the agents start reporting findings.
3. Approval requests show up under **Waiting on you**. Approve or reject each one and watch the agent finish.

Clicking **Run daily check** again resets the history and pending approvals, then replays the scenario.

### Configuration

| Variable | Default | Used by                                                                                                        |
| -------- | ------- | -------------------------------------------------------------------------------------------------------------- |
| `PORT`   | `3001`  | API listen port. If you change it, update the proxy in [apps/web/vite.config.ts](apps/web/vite.config.ts) too. |

## API reference

| Method | Path                  | Description                                              |
| ------ | --------------------- | -------------------------------------------------------- |
| `GET`  | `/api/health`         | Returns `{ ok: true }`                                   |
| `GET`  | `/api/events`         | SSE stream: replays history, then sends live `OpsEvent`s |
| `GET`  | `/api/approvals`      | Lists pending approvals                                  |
| `POST` | `/api/approvals/:id`  | Body `{ "decision": "approved" \| "rejected" }`          |
| `POST` | `/api/scenario/start` | Resets state and runs the demo scenario                  |

Example:

```bash
curl -N http://localhost:3001/api/events
curl -X POST http://localhost:3001/api/scenario/start
```

## Project layout

```
agent-ops-floor/
├── apps/
│   ├── api/                # Fastify server
│   │   └── src/
│   │       ├── server.ts     # routes + SSE
│   │       ├── bus.ts        # in-memory event bus and history
│   │       ├── approvals.ts  # approval store
│   │       └── scenario.ts   # scripted demo scenario
│   └── web/                # React + Vite UI
│       └── src/
│           ├── App.tsx         # layout and header
│           ├── Office.tsx      # isometric office (SVG)
│           ├── Avatar.tsx      # agent sprites
│           ├── Furniture.tsx   # desks, cabin, lounge
│           ├── layout.ts       # grid, desk positions, iso math
│           ├── motion.ts       # walking and paths
│           ├── SidePanel.tsx   # approvals + activity feed
│           └── useOpsStream.ts # SSE client and state reducer
├── packages/
│   └── shared/             # shared types (agents, events, approvals)
└── tsconfig.base.json
```

## Other scripts (web)

```bash
npm run build -w web     # type-check and build for production
npm run preview -w web   # serve the production build
npm run lint -w web      # ESLint
```

## Limitations

- All state is in memory. Restarting the API clears events and approvals.
- Agents follow a fixed script in [apps/api/src/scenario.ts](apps/api/src/scenario.ts). They don't call any cloud APIs.
- There is no authentication. Run it locally only.
