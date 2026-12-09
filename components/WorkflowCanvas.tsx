// n8n-style workflow canvas: dark dotted canvas, node cards connected by
// curved SVG lines with arrowheads — trigger → AI agent → tools → reply.

interface NodeDef {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  icon: string;
  iconBg: string;
  title: string;
  sub: string;
}

const W = 1160;
const H = 520;

const NODES: NodeDef[] = [
  {
    id: "trigger",
    label: "Trigger",
    x: 20, y: 185, w: 220, h: 150,
    icon: "W", iconBg: "#25D366",
    title: "WhatsApp Message Received",
    sub: "Trigger — a customer messages PrimeHomes on WhatsApp.",
  },
  {
    id: "agent",
    label: "AI Agent",
    x: 320, y: 185, w: 220, h: 150,
    icon: "AI", iconBg: "#5B2333",
    title: "AI Agent — Receptionist",
    sub: "Understands the enquiry and decides what to do next.",
  },
  {
    id: "listings",
    label: "Tool",
    x: 620, y: 20, w: 220, h: 120,
    icon: "L", iconBg: "#2F4858",
    title: "Get Listings",
    sub: "Looks up matching homes and land, with GH₵ prices.",
  },
  {
    id: "booking",
    label: "Tool",
    x: 620, y: 200, w: 220, h: 120,
    icon: "C", iconBg: "#2F4858",
    title: "Check Availability / Book Viewing",
    sub: "Offers days and times, then confirms the viewing.",
  },
  {
    id: "qualify",
    label: "Tool",
    x: 620, y: 380, w: 220, h: 120,
    icon: "Q", iconBg: "#2F4858",
    title: "Qualify Buyer",
    sub: "Asks budget, location, and property type.",
  },
  {
    id: "reply",
    label: "Reply",
    x: 940, y: 185, w: 220, h: 150,
    icon: "W", iconBg: "#25D366",
    title: "WhatsApp Reply",
    sub: "Sends the answer, listing, or booking back in seconds.",
  },
];

const PATHS = [
  "M 240 260 L 320 260",
  "M 540 260 C 580 260, 580 80, 620 80",
  "M 540 260 L 620 260",
  "M 540 260 C 580 260, 580 440, 620 440",
  "M 840 80 C 890 80, 890 260, 940 260",
  "M 840 260 L 940 260",
  "M 840 440 C 890 440, 890 260, 940 260",
];

export default function WorkflowCanvas() {
  return (
    <div>
      <div className="overflow-x-auto rounded-3xl">
        <div
          className="relative min-w-[1160px] rounded-3xl bg-[#23272E]"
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
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#8A919C" />
              </marker>
            </defs>
            {PATHS.map((d) => (
              <path key={d} d={d} stroke="#8A919C" strokeWidth="2" markerEnd="url(#wf-arrow)" />
            ))}
          </svg>

          {NODES.map((n) => (
            <div
              key={n.id}
              className="absolute rounded-xl border border-line bg-white p-4 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
              style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
              title={n.sub}
            >
              <p className="text-[10px] font-bold tracking-widest text-muted uppercase">{n.label}</p>
              <div className="mt-1.5 flex items-start gap-2.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                  style={{ backgroundColor: n.iconBg }}
                >
                  {n.icon}
                </span>
                <span className="text-[15px] leading-tight font-bold text-burgundy">{n.title}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{n.sub}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted sm:hidden">
        Scroll sideways to see the full workflow →
      </p>
    </div>
  );
}
