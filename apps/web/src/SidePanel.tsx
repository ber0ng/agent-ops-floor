import {
  AGENTS,
  type AgentId,
  type Approval,
  type OpsEvent,
} from "@ops-floor/shared";
import { describe } from "./useOpsStream";

type Props = {
  pending: Approval[];
  events: OpsEvent[];
  filter: AgentId | null;
  onClearFilter: () => void;
  onDecide: (id: string, decision: "approved" | "rejected") => void;
};

export function SidePanel({
  pending,
  events,
  filter,
  onClearFilter,
  onDecide,
}: Props) {
  const feed = (filter ? events.filter((e) => e.agentId === filter) : events)
    .slice()
    .reverse();

  return (
    <aside className="panel">
      <section>
        <h2>
          Waiting on you <span className="badge">{pending.length}</span>
        </h2>
        {pending.length === 0 && (
          <p className="muted">Nothing needs your OK.</p>
        )}
        {pending.map((a) => (
          <div key={a.id} className="card">
            <div className="card-agent">
              {AGENTS[a.agentId].name} · {a.action}
            </div>
            <div className="card-summary">{a.summary}</div>
            {a.details && <pre className="card-details">{a.details}</pre>}
            <div className="card-actions">
              <button
                className="approve"
                onClick={() => onDecide(a.id, "approved")}
              >
                Approve
              </button>
              <button
                className="reject"
                onClick={() => onDecide(a.id, "rejected")}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </section>

      <section className="feed">
        <h2>
          Activity
          {filter && (
            <button className="chip" onClick={onClearFilter}>
              {AGENTS[filter].name} ✕
            </button>
          )}
        </h2>
        {feed.map((e) => (
          <div key={e.id} className={`feed-item ${e.type}`}>
            <span className="time">
              {new Date(e.ts).toLocaleTimeString([], { hour12: false })}
            </span>
            <span className="who">{AGENTS[e.agentId].name}</span>
            <span className="what">{describe(e)}</span>
          </div>
        ))}
      </section>
    </aside>
  );
}
