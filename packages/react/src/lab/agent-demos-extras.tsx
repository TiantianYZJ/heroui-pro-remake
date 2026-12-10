// Storybook 剩余示例：Actions 4 / Json Render 3 / OpenUI 1 / Export drawer 6 / Templates 7。
import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { Xmark } from "@gravity-ui/icons";
import { ArrowRight } from "lucide-react";

/* ------------------------------------------------------------------ Actions */
export function AgentActionsDemo({ slug }: { slug: string }) {
  if (slug === "button-variants") {
    return (
      <div className="act-card">
        <div className="di-title">Button variants</div>
        <div className="di-sub">Every action keeps the same height and radius.</div>
        <div className="act-grid" style={{ marginTop: 14 }}>
          <Button variant="primary" size="sm">Primary</Button>
          <Button variant="secondary" size="sm">Secondary</Button>
          <Button variant="ghost" size="sm">Ghost</Button>
          <Button variant="outline" size="sm">Outline</Button>
          <Button variant="danger" size="sm">Danger</Button>
          <Button variant="primary" size="sm" isDisabled>Disabled</Button>
        </div>
      </div>
    );
  }
  if (slug === "buttons") {
    return (
      <div className="act-card">
        <div className="di-title">Suggested actions</div>
        <div className="di-sub">Full-width rows for the next best step.</div>
        <div className="act-stack" style={{ marginTop: 14 }}>
          {[
            ["Create a weekly report", "Report"],
            ["Export the current view", "CSV"],
            ["Invite a teammate", "Members"],
          ].map(([label, hint]) => (
            <button key={label} type="button" className="act-wide">
              <span>{label}</span>
              <span>{hint} <ArrowRight size={13} aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (slug === "followups") {
    return (
      <div className="act-card">
        <div className="di-title">Follow-ups</div>
        <div className="di-sub">Short prompts that keep the conversation moving.</div>
        <div className="act-stack" style={{ marginTop: 14 }}>
          {[
            "Compare this month with the previous quarter",
            "Show only accounts at risk",
            "Draft a follow-up email",
          ].map((label) => (
            <button key={label} type="button" className="act-followup">
              <span>{label}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    );
  }
  return <ApprovalDemo />;
}

function ApprovalDemo() {
  const [state, setState] = useState<"pending" | "approved" | "rejected">("pending");
  return (
    <div className="act-card">
      <div className="act-approval__head">
        <div>
          <div className="di-title">Approve deployment</div>
          <div className="di-sub">Production · dash.peyt.org · v2.4.0</div>
        </div>
        <span className={`di-chip ${state === "approved" ? "di-chip--success" : state === "rejected" ? "di-chip--danger" : "di-chip--warning"}`}>
          {state === "pending" ? "Pending" : state === "approved" ? "Approved" : "Rejected"}
        </span>
      </div>
      <div className="act-approval__body">
        3 services will restart. Health checks run for 90 seconds; the previous release is kept for rollback.
      </div>
      {state === "pending" ? (
        <div className="act-approval__actions">
          <Button size="sm" variant="primary" onPress={() => setState("approved")}>Approve</Button>
          <Button size="sm" variant="danger-soft" onPress={() => setState("rejected")}>Reject</Button>
        </div>
      ) : (
        <div className="act-approval__actions">
          <Button size="sm" variant="secondary" onPress={() => setState("pending")}>Reset demo</Button>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- Json Render */
export function AgentJsonDemo({ slug }: { slug: string }) {
  if (slug === "dataset-composition") {
    return (
      <div className="json-card">
        <div className="di-title">Dataset composition</div>
        <div className="di-sub">JSON describes the shape; the renderer lays it out.</div>
        <pre className="di-code">{`{
  "type": "dataset",
  "columns": ["project", "status", "owner"],
  "rows": 24,
  "actions": ["filter", "export"]
}`}</pre>
        <div className="di-tags">
          <span className="di-tag">24 rows</span>
          <span className="di-tag">3 columns</span>
          <span className="di-tag">2 actions</span>
        </div>
      </div>
    );
  }
  if (slug === "dataset-metrics") {
    return (
      <div className="json-card">
        <div className="di-title">Dataset metrics</div>
        <div className="di-sub">The same payload can drive numbers and a table.</div>
        <div className="di-grid-3" style={{ marginTop: 12 }}>
          {[
            ["Rows", "24"],
            ["Projects", "7"],
            ["Services", "16"],
          ].map(([label, value]) => (
            <div key={label} className="di-card di-card--soft" style={{ width: "auto", padding: 12 }}>
              <div className="di-small">{label}</div>
              <div style={{ fontSize: 20, fontWeight: 650 }}>{value}</div>
            </div>
          ))}
        </div>
        <pre className="di-code">{`{ "metric": "rows", "value": 24, "delta": +3 }`}</pre>
      </div>
    );
  }
  return <JsonStreamingDemo />;
}

const JSON_LINES = [
  "{",
  '  "type": "card",',
  '  "title": "Weekly pipeline",',
  '  "metrics": [',
  '    { "label": "Revenue", "value": "$128K" },',
  '    { "label": "Growth", "value": "+8.2%" }',
  "  ],",
  '  "actions": ["view", "export"]',
  "}",
];

function JsonStreamingDemo() {
  const [count, setCount] = useState(1);
  useEffect(() => {
    if (count >= JSON_LINES.length) return;
    const timer = window.setTimeout(() => setCount((n) => Math.min(JSON_LINES.length, n + 1)), 420);
    return () => window.clearTimeout(timer);
  }, [count]);
  return (
    <div className="json-card">
      <div className="agent-stream-controls">
        <Button size="sm" variant="ghost" onPress={() => setCount((n) => Math.min(JSON_LINES.length, n + 1))}>
          Advance stream
        </Button>
        <Button size="sm" variant="ghost" onPress={() => setCount(1)}>
          Restart
        </Button>
        <span className="agent-stream-status">
          Streaming · Lines: {count} / {JSON_LINES.length}
        </span>
      </div>
      <pre className="di-code agent-stream-code">
        {JSON_LINES.slice(0, count).join("\n")}
        {count < JSON_LINES.length && <span className="json-stream__cursor" />}
      </pre>
    </div>
  );
}

interface OpenUIStage {
  body: string | null;
  metrics?: Array<[string, string]>;
  action?: boolean;
}

const OPENUI_STAGES: OpenUIStage[] = [
  { body: null },
  { body: "Revenue" },
  { body: "Revenue rose 8% this month." },
  {
    body: "Revenue rose 8% this month.",
    metrics: [
      ["Revenue", "$128K"],
      ["Growth", "+8.2%"],
      ["Customers", "2,847"],
    ],
    action: true,
  },
 ];

export function AgentOpenUIDemo() {
  const [stage, setStage] = useState(0);
  const last = OPENUI_STAGES.length - 1;
  const current = OPENUI_STAGES[stage];

  useEffect(() => {
    if (stage >= last) return;
    const timer = window.setTimeout(() => setStage((n) => Math.min(last, n + 1)), 1200);
    return () => window.clearTimeout(timer);
  }, [stage, last]);

  return (
    <div className="agent-stream-shell">
      <div className="agent-stream-controls">
        <Button size="sm" variant="ghost" onPress={() => setStage((n) => Math.min(last, n + 1))}>
          Advance stream
        </Button>
        <Button size="sm" variant="ghost" onPress={() => setStage(0)}>
          Restart
        </Button>
        <span className="agent-stream-status">
          Streaming · Actions: {current.action === true ? 1 : 0}
        </span>
      </div>
      <section className="agent-stream-card">
        <h3>August performance</h3>
        <div className="agent-stream-body" key={stage}>
          {current.body !== null || stage < last ? (
            <p>
              {current.body}
              {stage < last && <span className="openui-cursor" />}
            </p>
          ) : null}
          {current.metrics !== undefined && (
            <div className="agent-stream-metrics">
              {current.metrics.map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          )}
          {current.action === true && (
            <Button size="sm" variant="secondary">View report</Button>
          )}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------- Export drawer */
const EXPORT_STATES: Record<string, { status: string; tone: string; actions: string[]; code: string }> = {
  saved: { status: "All changes saved", tone: "success", actions: ["Export"], code: '{\n  "format": "json",\n  "saved": true\n}' },
  unsaved: { status: "Unsaved changes", tone: "warning", actions: ["Save", "Export"], code: '{\n  "format": "json",\n  "saved": false\n}' },
  saving: { status: "Saving…", tone: "muted", actions: [], code: '{\n  "format": "json",\n  "saving": true\n}' },
  "save-failed": { status: "Save failed · retry", tone: "danger", actions: ["Retry"], code: '{\n  "error": "network",\n  "saved": false\n}' },
  "clipboard-fallback": { status: "Copied to clipboard", tone: "success", actions: ["Copy again"], code: '{\n  "format": "json",\n  "clipboard": true\n}' },
  native: { status: "Saved to Downloads", tone: "success", actions: ["Share"], code: '{\n  "format": "json",\n  "destination": "Downloads"\n}' },
};

export function AgentExportDemo({ slug }: { slug: string }) {
  const config = EXPORT_STATES[slug] ?? EXPORT_STATES.saved;
  const [format, setFormat] = useState("json");
  return (
    <div className="exp-panel">
      <div className="exp-head">
        <div className="exp-title">Export</div>
        <button type="button" className="exp-close" aria-label="Close export drawer">
          <Xmark width={13} height={13} />
        </button>
      </div>
      <div className="exp-body">
        <div>
          <div className="exp-label">Format</div>
          <div className="exp-format" style={{ marginTop: 6 }}>
            {["json", "csv", "markdown"].map((item) => (
              <button key={item} type="button" data-active={format === item} onClick={() => setFormat(item)}>
                {item.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="exp-label">Preview</div>
          <pre className="exp-preview" style={{ marginTop: 6 }}>{config.code}</pre>
        </div>
        <div className="exp-status">
          {slug === "saving" ? <span className="exp-spinner" /> : <span className="exp-dot" data-tone={config.tone} />}
          {config.status}
        </div>
      </div>
      <div className="exp-foot">
        {config.actions.length === 0 ? (
          <Button size="sm" variant="primary" isDisabled>Export</Button>
        ) : (
          config.actions.map((action, index) => (
            <Button key={action} size="sm" variant={index === 0 ? "primary" : "secondary"}>
              {action}
            </Button>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Templates */
const NAV = ["Overview", "Projects", "Deploys", "Members", "Settings"];

function TplFrame({ title, sub, children, active = "Overview" }: { title: string; sub: string; children: React.ReactNode; active?: string }) {
  return (
    <div className="tpl-frame">
      <aside className="tpl-side">
        <div className="tpl-brand">
          <span style={{ color: "var(--pro-primary)" }}>&gt;_</span> PEYT
        </div>
        <div className="tpl-nav">
          {NAV.map((item) => (
            <span key={item} className={item === active ? "is-active" : undefined}>
              {item}
            </span>
          ))}
        </div>
      </aside>
      <div className="tpl-main">
        <div className="tpl-head">
          <div>
            <div className="tpl-title">{title}</div>
            <div className="tpl-sub">{sub}</div>
          </div>
          <span className="di-chip di-chip--accent">Production</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function Bars() {
  return (
    <div className="tpl-bars">
      {[42, 58, 48, 66, 54, 72, 64, 78, 70, 86, 80, 92].map((height, index) => (
        <i key={index} style={{ height: `${height}%`, opacity: 0.45 + index * 0.04 }} />
      ))}
    </div>
  );
}

export function AgentTemplateDemo({ slug }: { slug: string }) {
  if (slug === "components") {
    return (
      <TplFrame title="Components" sub="The primitives used across every template." active="Overview">
        <div className="tpl-grid">
          {["Buttons", "Cards", "Charts", "Tables", "Forms", "Chat"].map((label) => (
            <div key={label} className="tpl-kpi">
              <span>{label}</span>
              <strong style={{ fontSize: 13 }}>Ready</strong>
            </div>
          ))}
        </div>
      </TplFrame>
    );
  }
  if (slug === "finances") {
    return (
      <TplFrame title="Finances" sub="Revenue, expenses and margin." active="Projects">
        <div className="tpl-grid">
          <div className="tpl-kpi"><span>Revenue</span><strong>$842K</strong></div>
          <div className="tpl-kpi"><span>Expenses</span><strong>$286K</strong></div>
          <div className="tpl-kpi"><span>Margin</span><strong>66%</strong></div>
        </div>
        <div className="tpl-chart">
          <div className="tpl-sub">Monthly revenue</div>
          <Bars />
        </div>
        <table className="tpl-table">
          <thead>
            <tr><th>Account</th><th>Plan</th><th>Revenue</th></tr>
          </thead>
          <tbody>
            <tr><td>Northwind</td><td>Enterprise</td><td>$248K</td></tr>
            <tr><td>Acme</td><td>Enterprise</td><td>$196K</td></tr>
          </tbody>
        </table>
      </TplFrame>
    );
  }
  if (slug === "crm") {
    return (
      <TplFrame title="Pipeline" sub="Deals by stage." active="Projects">
        <div className="tpl-crm">
          {[
            ["Qualified", ["Northwind", "Globex"]],
            ["Proposal", ["Acme", "Initech"]],
            ["Won", ["Umbrella"]],
          ].map(([stage, deals]) => (
            <div key={String(stage)} className="tpl-col">
              <div className="tpl-col__title">{stage}</div>
              {(deals as string[]).map((deal) => (
                <div key={deal} className="tpl-deal">
                  <strong>{deal}</strong>
                  <span>$48K · 2 weeks</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </TplFrame>
    );
  }
  if (slug === "chat" || slug === "chat-explore") {
    return (
      <TplFrame title="PEYT Chat" sub="A conversation with the workspace assistant." active="Overview">
        <div className="tpl-chat">
          <div className="tpl-chat__list">
            {["Workspace health", "Deploy summary", "API spend"].map((room, index) => (
              <div key={room} className="tpl-chat__row" style={{ background: index === 0 ? "var(--pro-surface)" : undefined }}>
                {room}
              </div>
            ))}
          </div>
          <div className="tpl-chat__thread">
            <div className="tpl-bubble">Are all nodes healthy?</div>
            <div className="tpl-bubble is-me">All 17 nodes are reporting. No open incidents.</div>
            {slug === "chat-explore" && (
              <div className="di-tags">
                <span className="di-tag">Show API spend</span>
                <span className="di-tag">Compare with last week</span>
              </div>
            )}
            <div className="tpl-prompt">Ask the workspace…</div>
          </div>
        </div>
      </TplFrame>
    );
  }
  if (slug === "email") {
    return (
      <TplFrame title="Inbox" sub="Deploy notifications and mentions." active="Overview">
        <div className="tpl-mail">
          <div className="tpl-mail__list">
            {[
              ["Deploy complete", "dash · 2m"],
              ["API monitor", "balance low · 1h"],
              ["Weekly digest", "Monday · 1d"],
            ].map(([subject, meta], index) => (
              <div key={subject} className={`tpl-mail__row${index === 0 ? " is-active" : ""}`}>
                <strong>{subject}</strong>
                <span>{meta}</span>
              </div>
            ))}
          </div>
          <div className="tpl-mail__body">
            <h3>Deploy complete</h3>
            <p>v2.4.0 is live on dash.peyt.org. Health checks passed in 12 seconds.</p>
            <p>Previous release kept for rollback.</p>
            <Button size="sm" variant="primary">View deployment</Button>
          </div>
        </div>
      </TplFrame>
    );
  }
  return (
    <TplFrame title="Overview" sub="The studio at a glance.">
      <div className="tpl-grid">
        <div className="tpl-kpi"><span>Projects</span><strong>7</strong></div>
        <div className="tpl-kpi"><span>Services</span><strong>16</strong></div>
        <div className="tpl-kpi"><span>Nodes</span><strong>17</strong></div>
      </div>
      <div className="tpl-chart">
        <div className="tpl-sub">Deployments</div>
        <Bars />
      </div>
      <table className="tpl-table">
        <thead>
          <tr><th>Project</th><th>Status</th><th>Owner</th></tr>
        </thead>
        <tbody>
          <tr><td>PEYT Chat</td><td>Active</td><td>TiantianYZJ</td></tr>
          <tr><td>PEYT Dashboard</td><td>Active</td><td>Alex Chen</td></tr>
        </tbody>
      </table>
    </TplFrame>
  );
}
