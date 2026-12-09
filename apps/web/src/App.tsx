import { useState } from "react";
import type { AgentId } from "@ops-floor/shared";
import { useOpsStream } from "./useOpsStream";
import { Office } from "./Office";
import { SidePanel } from "./SidePanel";
import "./App.css";

export default function App() {
  const ops = useOpsStream();
  const [selected, setSelected] = useState<AgentId | null>(null);

  return (
    <div className="app">
      <header>
        <h1>Ops Floor</h1>
        <span className={`conn ${ops.connected ? "on" : "off"}`}>
          {ops.connected ? "● Live" : "● Disconnected"}
        </span>
        <button className="primary" onClick={ops.startScenario}>
          Run daily check
        </button>
      </header>
      <main>
        <Office
          status={ops.status}
          lastMessage={ops.lastMessage}
          events={ops.events}
          selected={selected}
          onSelect={(id) => setSelected((s) => (s === id ? null : id))}
        />
        <SidePanel
          pending={ops.pending}
          events={ops.events}
          filter={selected}
          onClearFilter={() => setSelected(null)}
          onDecide={ops.decide}
        />
      </main>
    </div>
  );
}
