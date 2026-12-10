// n8n-style workflow canvas: dark dotted canvas, five labelled lanes —
// Intake, The Brain (strict rules), Gates (deterministic), Reply Audit,
// Handover & Follow-up. This is a strict, smart receptionist system,
// not a simple chat flow: the agent answers only from business data,
// bookings need written confirmation plus a real calendar write, and
// every reply is guardrail-checked before it is sent.

interface LaneDef {
  id: string;
  num: string;
  name: string;
  purpose: string;
  accent: string;
  nodes: { icon: string; iconBg: string; title: string; sub: string }[];
}

const W = 1160;
const H = 672;

const LANES: LaneDef[] = [
  {
    id: "intake",
    num: "Lane 1",
    name: "Intake",
    purpose: "Every enquiry starts here",
    accent: "#29B6E8",
    nodes: [
      {
        icon: "V", iconBg: "#29B6E8",
        title: "Website visitor message",
        sub: "A visitor opens the live chat on the business website.",
      },
      {
        icon: "!", iconBg: "#29B6E8",
        title: "Intent + urgency detection",
        sub: "Leaking roof emergency, a quote, or a general question — sorted in seconds.",
      },
      {
        icon: "D", iconBg: "#29B6E8",
        title: "Visitor details captured",
        sub: "Name, postcode and the roof problem, taken in the chat.",
      },
    ],
  },
  {
    id: "brain",
    num: "Lane 2",
    name: "The Brain",
    purpose: "Strict rules, not guesswork",
    accent: "#16324F",
    nodes: [
      {
        icon: "S", iconBg: "#16324F",
        title: "Receptionist agent",
        sub: "Sarah answers only from the business's real data: services, prices, areas.",
      },
      {
        icon: "✕", iconBg: "#16324F",
        title: "Hard rule: never invent",
        sub: "No invented price, time slot or availability. If she does not know, she says so.",
      },
      {
        icon: "J", iconBg: "#16324F",
        title: "Checks with the owner",
        sub: "Anything outside the script goes to James in the same thread.",
      },
    ],
  },
  {
    id: "gates",
    num: "Lane 3",
    name: "Gates",
    purpose: "Decided by the system, not the agent",
    accent: "#29B6E8",
    nodes: [
      {
        icon: "✓", iconBg: "#29B6E8",
        title: "Pre-action authorisation",
        sub: "Nothing is booked or quoted until the gate allows it.",
      },
      {
        icon: "✎", iconBg: "#29B6E8",
        title: "Customer confirms in writing",
        sub: "Sarah proposes a day and time; the customer replies to confirm.",
      },
      {
        icon: "C", iconBg: "#29B6E8",
        title: "Calendar write + reference",
        sub: "No booking exists until the calendar writes it — the confirmation quotes the reference it returns.",
      },
    ],
  },
  {
    id: "audit",
    num: "Lane 4",
    name: "Reply Audit",
    purpose: "Checked before it is sent",
    accent: "#16324F",
    nodes: [
      {
        icon: "✓", iconBg: "#16324F",
        title: "Guardrail check",
        sub: "Every reply is checked before it reaches the customer: facts, tone, promises.",
      },
      {
        icon: "⏸", iconBg: "#16324F",
        title: "Held for human review",
        sub: "Low-confidence or flagged replies are held — never sent — until James approves them.",
      },
      {
        icon: "★", iconBg: "#16324F",
        title: "Every conversation scored",
        sub: "Resolution, accuracy, tone and handover — scored against a written rubric.",
      },
    ],
  },
  {
    id: "handover",
    num: "Lane 5",
    name: "Handover & Follow-up",
    purpose: "You stay in control",
    accent: "#29B6E8",
    nodes: [
      {
        icon: "⇄", iconBg: "#29B6E8",
        title: "Human takeover in-thread",
        sub: "You or the customer can take over at any point — the full conversation comes with it.",
      },
      {
        icon: "!", iconBg: "#29B6E8",
        title: "Owner alerts",
        sub: "Emergencies and new bookings alert the owner straight away.",
      },
      {
        icon: "↻", iconBg: "#29B6E8",
        title: "Follow-up chases quiet quotes",
        sub: "Quotes that go quiet get a polite follow-up, so no job is lost.",
      },
    ],
  },
];

const LANE_TOP = 8;
const LANE_H = 128;
const LANE_GAP = 4;
const NODE_X = [190, 490, 790];
const NODE_W = 280;
const NODE_H = 104;

export default function WorkflowCanvas() {
  return (
    <div>
      <div className="overflow-x-auto rounded-3xl">
        <div
          className="relative min-w-[1160px] rounded-3xl bg-navy-deep"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            height: H,
          }}
        >
          <svg
            className="absolute inset-0"
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="wf-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.45)" />
              </marker>
            </defs>
            {LANES.map((lane, li) => {
              const cy = LANE_TOP + li * (LANE_H + LANE_GAP) + 12 + NODE_H / 2;
              return (
                <g key={lane.id}>
                  <path d={`M ${NODE_X[0] + NODE_W} ${cy} L ${NODE_X[1]} ${cy}`} stroke="rgba(255,255,255,0.45)" strokeWidth="2" markerEnd="url(#wf-arrow)" />
                  <path d={`M ${NODE_X[1] + NODE_W} ${cy} L ${NODE_X[2]} ${cy}`} stroke="rgba(255,255,255,0.45)" strokeWidth="2" markerEnd="url(#wf-arrow)" />
                </g>
              );
            })}
          </svg>

          {LANES.map((lane, li) => {
            const top = LANE_TOP + li * (LANE_H + LANE_GAP);
            return (
              <div key={lane.id}>
                <div
                  className="absolute rounded-2xl"
                  style={{
                    left: 8,
                    top,
                    width: W - 16,
                    height: LANE_H,
                    backgroundColor: li % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.06)",
                  }}
                />
                <div
                  className="absolute flex flex-col justify-center rounded-xl px-3 py-2"
                  style={{ left: 16, top: top + 12, width: 150, height: NODE_H, borderLeft: `4px solid ${lane.accent}` }}
                >
                  <p className="text-[10px] font-bold tracking-widest text-white/50 uppercase">{lane.num}</p>
                  <p className="mt-0.5 text-sm leading-tight font-bold text-white">{lane.name}</p>
                  <p className="mt-1 text-[11px] leading-snug text-white/60">{lane.purpose}</p>
                </div>
                {lane.nodes.map((n, ni) => (
                  <div
                    key={n.title}
                    className="absolute rounded-xl border border-line bg-white p-3 shadow-md ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-xl"
                    style={{ left: NODE_X[ni], top: top + 12, width: NODE_W, height: NODE_H }}
                    title={n.sub}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                        style={{ backgroundColor: n.iconBg }}
                      >
                        {n.icon}
                      </span>
                      <span className="text-[14px] leading-tight font-bold text-navy">{n.title}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-muted">{n.sub}</p>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted sm:hidden">
        Scroll sideways to see the full workflow →
      </p>
    </div>
  );
}
