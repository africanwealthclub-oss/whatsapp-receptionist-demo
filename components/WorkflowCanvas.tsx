// n8n-style workflow canvas: dark dotted canvas, node cards connected by
// curved SVG lines with arrowheads — visitor → receptionist → tools →
// booking confirmed + handover to the owner.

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
    icon: "V", iconBg: "#29B6E8",
    title: "Website Visitor",
    sub: "Trigger — a visitor opens the live chat on the business website.",
  },
  {
    id: "agent",
    label: "Receptionist",
    x: 320, y: 185, w: 220, h: 150,
    icon: "S", iconBg: "#16324F",
    title: "Live Chat Receptionist",
    sub: "Sarah greets the visitor, understands the enquiry and decides what to do next.",
  },
  {
    id: "services",
    label: "Tool",
    x: 620, y: 20, w: 220, h: 120,
    icon: "£", iconBg: "#0E2233",
    title: "Get Services",
    sub: "Looks up matching services with £ prices from the business data.",
  },
  {
    id: "booking",
    label: "Tool",
    x: 620, y: 200, w: 220, h: 120,
    icon: "C", iconBg: "#0E2233",
    title: "Book Inspection",
    sub: "Offers days and times, then confirms the inspection.",
  },
  {
    id: "qualify",
    label: "Tool",
    x: 620, y: 380, w: 220, h: 120,
    icon: "Q", iconBg: "#0E2233",
    title: "Qualify Job",
    sub: "Asks roof type, area, and how urgent the job is.",
  },
  {
    id: "reply",
    label: "Confirmed",
    x: 940, y: 185, w: 220, h: 150,
    icon: "✓", iconBg: "#1E7A4C",
    title: "Booking Confirmed + Handover to Owner",
    sub: "The inspection is confirmed and the enquiry lands in the owner's inbox.",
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
                <span className="text-[15px] leading-tight font-bold text-navy">{n.title}</span>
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
