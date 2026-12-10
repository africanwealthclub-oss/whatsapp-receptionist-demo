import Link from "next/link";
import BookingWalkthrough from "../components/BookingWalkthrough";
import ChatSim from "../components/ChatSim";
import { DASHBOARD_SCREENSHOT } from "../components/DashboardScreenshot";
import DemoLoginButton from "../components/DemoLogin";
import FloatingChat from "../components/FloatingChat";
import LaneDetails from "../components/LaneDetails";
import WorkflowCanvas from "../components/WorkflowCanvas";
import { AREAS, CONTACT, SERVICES } from "../lib/services";
import { seedEnquiries } from "../lib/store";

const EXAMPLE_PHOTO =
  "https://images.pexels.com/photos/31771166/pexels-photo-31771166.jpeg?auto=compress&cs=tinysrgb&w=1600";

const TRY_IDEAS = [
  "Say “I’ve got a leak” and see how Sarah triages it",
  "Ask how much a flat roof costs — she answers from the price list",
  "Ask how much a chimney repair costs — she won’t guess a price",
  "Ask for a written quote — Sarah writes it from the price list and James approves it",
  "Book an inspection — pick a day and a time, then confirm it in writing",
  "Type “talk to the team” at any point",
];

const STEPS = [
  {
    n: "1",
    title: "Add one embed script",
    text: "A short script on your website places the chat widget on every page. No rebuild, no new tools to learn.",
  },
  {
    n: "2",
    title: "Sarah answers only from your real data",
    text: "She greets every visitor, qualifies them, and answers from your services, prices and areas. If she doesn't know, she says so — she never guesses.",
  },
  {
    n: "3",
    title: "Nothing is booked until you confirm it",
    text: "She proposes a day and time, you confirm it in writing, and the booking is only created when the calendar writes it — with the booking reference the calendar returns.",
  },
  {
    n: "4",
    title: "Every reply is checked first",
    text: "Facts, tone and promises are checked before anything is sent. Anything unsure goes to you, and every conversation is scored — resolution, accuracy, tone, handover.",
  },
];

const TOM_TRANSCRIPT: { from: "sarah" | "tom"; text: string }[] = [
  { from: "sarah", text: "Hi, this is Sarah at Crown Roofing Co. How can I help?" },
  { from: "tom", text: "I need a quote for a full re-roof." },
  { from: "sarah", text: "Happy to help with a quote. What kind of roof is it?" },
  { from: "tom", text: "Slate." },
  { from: "sarah", text: "And whereabouts are you?" },
  { from: "tom", text: "Halifax." },
  { from: "sarah", text: "A full re-roof is from £5,500. The exact figure depends on the roof, so the inspection is the best next step — shall I book one in?" },
  { from: "tom", text: "Yes, please — Saturday morning." },
  { from: "sarah", text: "Saturday at 11:00 AM works. Shall I lock it in?" },
  { from: "tom", text: "Yes, book it." },
  { from: "sarah", text: "You're booked in, Tom — your reference is CR-2026-0148.\n• Full re-roof — Slate, Halifax\n• Inspection: Saturday at 11:00 AM\n\nLet me bring James in — he'll confirm the inspection time." },
];

const FEATURES = [
  {
    title: "Greeting",
    text: "Sarah greets every visitor by name at the business — short, warm, and in the brand's own voice. Nobody waits on a form or a queue.",
  },
  {
    title: "Qualification",
    text: "She asks what matters before the owner ever sees the enquiry: what the problem is, what kind of roof, and where the visitor is.",
  },
  {
    title: "Triage",
    text: "An emergency leak is treated as urgent and pushed to the front; a routine quote takes the calm path. The visitor is never asked the same question twice.",
  },
  {
    title: "Booking",
    text: "She proposes a day and time from the real calendar, the customer confirms in writing, and only then is the booking created — with the reference the calendar returns.",
  },
  {
    title: "Handover",
    text: "The owner can take over inside the same thread at any point, and so can the customer. The full conversation comes with it — nothing is lost.",
  },
  {
    title: "Follow-up",
    text: "Quotes that go quiet get a polite follow-up, so no job is lost to a missed message. Emergencies and new bookings alert the owner straight away.",
  },
  {
    title: "Audit",
    text: "Every reply is checked before it is sent, and every conversation is scored on resolution, accuracy, tone and handover. The owner sees the scores — and any reply that was held.",
  },
  {
    title: "Waiting list",
    text: "When a booking is cancelled, the freed slot is offered to the waiting list in priority order. First to confirm in writing gets it — dead diary time becomes a booking.",
  },
  {
    title: "Customer memory",
    text: "Every enquiry builds a customer record. When a regular comes back, Sarah greets them with their own history — last job, last price, last visit — instead of treating them as a stranger.",
  },
  {
    title: "Job loop",
    text: "After the booking, the receptionist keeps the customer warm: van on the way, job done, then a Google review ask at the right moment. Reviews are what win the next job.",
  },
  {
    title: "Quote builder",
    text: "Sarah writes a priced quote from the business price list in the chat and sends it for acceptance. The owner approves it before it goes — and work with no price in the list never gets a quote.",
  },
];

const FAQS = [
  {
    q: "How is it installed on my website?",
    a: "One short embed script places the chat widget on every page. No rebuild, no new tools to learn, and nothing for visitors to install.",
  },
  {
    q: "What happens at night, when nobody is in?",
    a: "Sarah still answers, qualifies and books — visitors get a reply in seconds at any hour. The owner sees everything in the inbox in the morning, and emergencies are flagged straight away.",
  },
  {
    q: "What if Sarah does not know the answer?",
    a: "She says so and brings the owner in — she never guesses. Chimney work is the proof: it has no price in the business price list, so Sarah will not invent one.",
  },
  {
    q: "Can the owner take over a conversation?",
    a: "Yes — at any point, inside the same thread. The owner picks up with the full conversation in front of them, and the visitor never has to repeat themselves.",
  },
  {
    q: "Who sees the inbox?",
    a: "The owner signs in to the inbox and sees every qualified enquiry — name, phone, issue, roof type, area and inspection time — plus the reply-audit scores for each conversation.",
  },
  {
    q: "What does the reply audit do?",
    a: "Before any reply reaches a visitor, it is checked against the business's real data, the brand voice, and what the business can actually promise. Replies the check is unsure about are held for the owner to review instead of being sent.",
  },
];

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  inspection: "Inspection booked",
};

/* Without / With — Relato pattern, adapted to our real product facts only. */
const WITHOUT = [
  "Enquiries sit unanswered while the owner is on a roof",
  "Visitors wait on a form or a queue — or give up and call the next roofer",
  "Quotes that go quiet are lost; nobody follows up",
  "Bookings are taken on trust, with no confirmation and no reference",
  "Nobody remembers the regulars — every visitor starts from zero",
  "A cancelled slot stays empty and the diary loses the day",
];

const WITH_SARAH = [
  "Every visitor answered in seconds, at any hour",
  "Sarah qualifies the job, then books only after written confirmation — with the calendar reference",
  "Every reply is checked before it is sent; unsure replies are held for the owner",
  "Quotes that go quiet get a polite follow-up",
  "A cancelled slot is offered to the waiting list — first to confirm gets it",
  "Regulars are greeted with their own history: last job, last price, last visit",
];

/* Proof strip — real numbers from the live demo only. */
const PROOF_STATS = [
  { value: "19s", label: "Average first reply, across the demo conversations" },
  { value: "4.5 / 5", label: "Average reply-audit score" },
  { value: "4", label: "Conversations answered in the last 7 days" },
  { value: "3", label: "Inspections booked with a confirmed time" },
];

export default function Home() {
  const preview = seedEnquiries();
  return (
    <main className="min-h-screen">
      {/* Sticky top nav */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-base font-extrabold text-white">
              N
            </span>
            <span className="font-display text-xl font-bold text-navy">
              Nosyra <span className="text-cyan">Receptionist</span>
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-semibold text-ink sm:gap-6">
            <Link href="#features" className="hidden hover:text-navy md:inline">Features</Link>
            <Link href="#how" className="hidden hover:text-navy md:inline">How it works</Link>
            <Link href="#live-example" className="hidden hover:text-navy md:inline">Demo</Link>
            <Link href="#faq" className="hidden hover:text-navy md:inline">FAQ</Link>
            <Link href="/admin" className="hidden hover:text-navy sm:inline">Owner inbox</Link>
            <Link
              href="#live-example"
              className="rounded-full bg-navy px-4 py-2 text-white transition hover:bg-navy-deep"
            >
              Chat now
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero — centred SaaS hero, live chat as the product preview.
          Symmetry pattern: soft brand-colour shapes behind the headline. */}
      <section className="relative mx-auto max-w-6xl overflow-hidden px-4 pt-14 pb-10 text-center sm:px-6 lg:pt-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-16 left-[8%] h-56 w-56 rounded-full bg-tint-cyan opacity-70 blur-2xl" />
          <div className="absolute top-24 right-[6%] h-44 w-44 rounded-full bg-tint-navy opacity-80 blur-2xl" />
        </div>
        <div className="relative">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-navy shadow-sm">
          <span className="inline-block h-2 w-2 rounded-full bg-cyan" />
          Live demo below — Sarah is answering for Crown Roofing Co right now
        </p>
        <h1 className="font-display mx-auto mt-5 max-w-3xl text-4xl leading-[1.05] font-bold tracking-tight text-navy sm:text-5xl lg:text-6xl">
          Every visitor answered in seconds.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          The live-chat receptionist for your website. It greets every visitor,
          qualifies them, books the appointment, and hands over to you — like a
          real person, never like a machine. No missed enquiries, no forms, no waiting.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="#live-example"
            className="rounded-full bg-navy px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-navy-deep hover:shadow-md"
          >
            Try the live chat ↓
          </Link>
          <Link
            href="#how"
            className="rounded-full border border-navy bg-white px-6 py-3 text-sm font-bold text-navy transition hover:-translate-y-0.5 hover:bg-navy hover:text-white hover:shadow-md"
          >
            See how it works
          </Link>
        </div>

        {/* Product preview — a real screenshot of the owner dashboard,
            not a mockup: Crown Roofing Co's Overview, captured from the
            live product. The interactive chat is in the demo section below. */}
        <div className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-3xl border border-line bg-white shadow-2xl ring-1 ring-black/5">
          <div className="flex items-center gap-2 border-b border-line bg-base px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-navy" />
            <span className="h-3 w-3 rounded-full bg-cyan" />
            <span className="h-3 w-3 rounded-full bg-navy/40" />
            <span className="ml-2 truncate rounded-md bg-white px-3 py-1 text-xs font-semibold text-muted">
              Crown Roofing Co — owner dashboard
            </span>
          </div>
          <img
            src={DASHBOARD_SCREENSHOT}
            alt="The Crown Roofing Co owner dashboard — today's bookings, conversations, follow-ups and the freed slot, with the reply-audit score"
            className="block w-full"
          />
          <p className="border-t border-line bg-base px-4 py-3 text-xs leading-relaxed text-muted">
            The real owner dashboard — this is what James sees every morning:
            today&apos;s bookings, the follow-ups due, and the freed slot offered
            to the waiting list. Try the live chat in the demo below.
          </p>
        </div>
        </div>
      </section>

      {/* Social-proof strip — demo numbers only, nothing invented */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-sm lg:grid-cols-4">
          {PROOF_STATS.map((s) => (
            <div key={s.label} className="bg-white px-5 py-5 text-center">
              <p className="font-display text-3xl font-bold text-navy tabular-nums">{s.value}</p>
              <p className="mx-auto mt-1 max-w-[220px] text-xs leading-snug font-semibold text-muted">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          From the live Crown Roofing Co demo — the same numbers the owner sees in the inbox.
        </p>
      </section>

      {/* Without / With — Relato comparison pattern, our real product facts only */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <p className="text-center text-xs font-bold tracking-widest text-cyan uppercase">The difference</p>
        <h2 className="font-display mx-auto mt-2 max-w-2xl text-center text-3xl font-bold text-navy sm:text-4xl">
          Without a receptionist, or with Sarah
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-white p-7 shadow-sm">
            <h3 className="text-lg font-bold text-muted">Without a receptionist</h3>
            <ul className="mt-5 space-y-3.5">
              {WITHOUT.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-muted">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-line text-xs font-bold text-muted">✕</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-navy p-7 shadow-xl">
            <h3 className="text-lg font-bold text-white">With Sarah</h3>
            <ul className="mt-5 space-y-3.5">
              {WITH_SARAH.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-white/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan text-xs font-bold text-navy-deep">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features grid — the eleven jobs */}
      <section id="features" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-bold tracking-widest text-cyan uppercase">Features</p>
          <h2 className="font-display mt-2 max-w-2xl text-3xl font-bold text-navy sm:text-4xl">What the receptionist does, in detail</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">
            Eleven jobs, done on every conversation — from the first hello to the
            review ask after the job is done.
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="rounded-2xl border border-line bg-base p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <p className="font-display text-sm font-bold text-cyan tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-base font-bold text-navy">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
            <div className="rounded-2xl bg-navy p-6">
              <h3 className="text-base font-bold text-white">And nothing it should not do</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                It never invents a price, a time slot, or an availability. It never
                books anything the customer has not confirmed in writing. And it
                never sends a reply the audit check is unsure about.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-xs font-bold tracking-widest text-cyan uppercase">How it works</p>
        <h2 className="font-display mt-2 text-3xl font-bold text-navy sm:text-4xl">Up and running in four steps</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          One embed script on the business website. The receptionist does the rest — and
          the owner stays in control of every booking.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="font-display text-3xl font-bold text-cyan">{s.n}</p>
              <h3 className="mt-2 text-lg font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 rounded-2xl bg-navy px-5 py-4 text-sm leading-relaxed text-white">
          The receptionist answers from the business&apos;s own services and prices — never
          from guesswork. Anything outside its script goes straight to the owner, and
          every reply is checked before it is sent.
        </p>
      </section>

      {/* Workflow canvas */}
      <section id="workflow" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-bold tracking-widest text-cyan uppercase">The workflow</p>
          <h2 className="font-display mt-2 text-3xl font-bold text-navy sm:text-4xl">See the workflow</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">
            A strict, smart receptionist system — not a simple chat flow. Five lanes,
            each doing one job: the enquiry comes in, the receptionist answers only
            from real business data, fixed gates decide what may be booked, every
            reply is checked before it is sent, and the owner can take over at any
            point.
          </p>
          <div className="mt-8">
            <WorkflowCanvas />
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-base p-6">
              <h3 className="text-base font-bold text-navy">Built on n8n</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The workflow runs on n8n: an AI Agent node, a Guardrails node that
                checks every reply, and a human-review step for anything unsure.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-base p-6">
              <h3 className="text-base font-bold text-navy">Real calendar</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Availability comes from the business&apos;s real calendar. A booking
                only exists after the calendar write — the confirmation quotes the
                booking reference the calendar returns.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-base p-6">
              <h3 className="text-base font-bold text-navy">Reply audit (LLM judge)</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                An independent check scores every reply against a written rubric —
                resolution, accuracy, tone, handover — and the owner sees the scores
                in the inbox.
              </p>
            </div>
          </div>

          {/* Lane detail: expandable panels, one per lane */}
          <h3 className="font-display mt-12 text-2xl font-bold text-navy">Inside each lane</h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-muted">
            Click a lane to open its detail — what it does, its sub-steps in
            order, the rule it applies, the data it uses, the edge case, and
            the tool behind it.
          </p>
          <LaneDetails />
        </div>
      </section>

      <BookingWalkthrough />

      {/* Live example — Crown Roofing Co (the demo) */}
      <section id="live-example" className="bg-crown-base py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <img
            src="/crown-roofing-logo.svg"
            alt="Crown Roofing Co. — Roofs built to last."
            className="h-16 w-auto"
          />
          <p className="mt-6 text-xs font-bold tracking-widest text-brick uppercase">Demo — see it working</p>
          <h2 className="font-crown mt-2 text-3xl font-bold tracking-tight text-crown-slate uppercase sm:text-4xl">
            See it working — {CONTACT.name}
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-crown-muted">
            A roofing company in Leeds. {CONTACT.tagline} No fuss, no jargon — Sarah
            answers their enquiries here: she triages leaking roofs, asks about the
            roof, and books the inspection. Try it yourself: type freely or tap a
            quick reply.
          </p>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
            <div>
              <h3 className="font-crown text-sm font-bold tracking-wide text-crown-slate uppercase">What Crown Roofing Co offers</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {SERVICES.map((svc) => (
                  <div key={svc.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-bold text-crown-slate">{svc.title}</h4>
                      <span className="shrink-0 rounded-full bg-crown-amber/25 px-2.5 py-1 text-xs font-extrabold text-crown-slate">
                        {svc.priceLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-crown-muted">{svc.text}</p>
                  </div>
                ))}
              </div>
              <h3 className="font-crown mt-8 text-sm font-bold tracking-wide text-crown-slate uppercase">Areas covered</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {AREAS.map((a) => (
                  <span key={a} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-crown-slate">
                    {a}
                  </span>
                ))}
              </div>
              <p className="mt-6 text-sm leading-relaxed text-crown-muted">
                {CONTACT.name} · {CONTACT.tagline} · {CONTACT.city} · {CONTACT.phone} · {CONTACT.email}
              </p>
              <h3 className="font-crown mt-8 text-sm font-bold tracking-wide text-crown-slate uppercase">Things to try</h3>
              <ul className="mt-3 space-y-2.5">
                {TRY_IDEAS.map((idea) => (
                  <li key={idea} className="flex items-start gap-2.5 text-sm text-ink">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-brick">✓</span>
                    {idea}
                  </li>
                ))}
              </ul>
              <p className="mt-8 rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed text-crown-muted">
                When you book an inspection, the enquiry is saved in this browser and appears in the{" "}
                <Link href="/admin" className="font-bold text-brick underline">owner inbox →</Link>
              </p>
            </div>
            <ChatSim />
          </div>

          <div className="relative mt-12 overflow-hidden rounded-3xl">
            <img
              src={EXAMPLE_PHOTO}
              alt="A roofer at work on a new house roof"
              className="h-[300px] w-full object-cover object-top sm:h-[360px]"
            />
            <div className="absolute left-4 max-w-[85%] rounded-2xl bg-white/95 px-4 py-3 shadow-lg" style={{ top: "calc(100% - 6.5rem)" }}>
              <p className="text-xs font-bold text-muted">SARAH · CROWN ROOFING CO</p>
              <p className="mt-1 text-sm leading-snug text-ink">
                “Let me bring James in — he&apos;ll confirm the inspection time.”
              </p>
            </div>
          </div>

          {/* A quote, handled the same way — Telli-style case study card:
              a real conversation from the demo, not a made-up testimonial */}
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_420px] lg:items-start">
            <div>
              <p className="text-xs font-bold tracking-widest text-brick uppercase">Case study — from the live demo</p>
              <h3 className="font-crown mt-2 text-sm font-bold tracking-wide text-crown-slate uppercase">A quote, handled the same way</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-crown-muted">
                The live chat above is the one to try yourself. This is how the same
                receptionist handled a re-roof quote — Tom Bradley from Halifax asked
                for a price, and Sarah answered it from the price list, qualified him,
                and booked the inspection. The enquiry is in the owner inbox as
                reference CR-2026-0148.
              </p>
              <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed text-crown-muted">
                The price moment matters: a full re-roof is from £5,500 in the price
                list, so Sarah could quote it. A chimney repair has no price in the
                list — ask her about one in the live chat and she will not guess.
              </p>
            </div>
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-xl">
              <div className="flex items-center gap-3 bg-crown-slate px-4 py-3 text-white">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brick text-base font-extrabold text-white">S</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">Sarah · {CONTACT.name}</p>
                  <p className="text-xs text-white/80">Conversation with Tom Bradley · Halifax</p>
                </div>
              </div>
              <div className="space-y-2.5 bg-base px-3 py-4">
                {TOM_TRANSCRIPT.map((m, i) =>
                  m.from === "tom" ? (
                    <div key={i} className="flex justify-end">
                      <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-crown-slate px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm">
                        <p className="whitespace-pre-line">{m.text}</p>
                      </div>
                    </div>
                  ) : (
                    <div key={i} className="flex justify-start">
                      <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-sm">
                        <p className="whitespace-pre-line">{m.text}</p>
                      </div>
                    </div>
                  ),
                )}
              </div>
              <p className="border-t border-line bg-white px-4 py-3 text-xs leading-relaxed text-muted">
                Booked: Full re-roof — Slate, Halifax · Saturday at 11:00 AM · Reference CR-2026-0148
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Owner inbox preview */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-xs font-bold tracking-widest text-cyan uppercase">For the owner</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display mt-2 text-3xl font-bold text-navy sm:text-4xl">What the owner sees</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-muted">
              Every qualified enquiry lands in one inbox — with the visitor&apos;s name,
              phone, issue, roof type, area, and inspection time. No more missed messages.
            </p>
          </div>
          <Link
            href="/admin"
            className="rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
          >
            Open the owner inbox →
          </Link>
        </div>
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-white">
          <div className="grid grid-cols-3 gap-2 border-b border-line bg-base px-5 py-3 text-xs font-bold tracking-wide text-muted uppercase">
            <span>Visitor</span><span>Job</span><span>Inspection</span>
          </div>
          {preview.map((r) => (
            <div key={r.id} className="grid grid-cols-3 items-center gap-2 border-b border-line px-5 py-3 text-sm last:border-0">
              <span className="font-semibold text-ink">{r.name}</span>
              <span className="text-muted">{r.service} · {r.area}</span>
              <span className="flex flex-wrap items-center gap-2 text-muted">
                {r.day} · {r.time}
                <span className="rounded-full bg-base px-2 py-0.5 text-[11px] font-bold text-navy">{STATUS_LABEL[r.status]}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-2xl bg-navy px-5 py-4 text-sm leading-relaxed text-white">
          Reply audit: every conversation is scored — resolution, accuracy, tone,
          handover — and replies the check is unsure about are held for review
          instead of being sent. One reply is currently held for review in the inbox.
        </p>
      </section>

      {/* Customer view preview */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-bold tracking-widest text-cyan uppercase">For the customer</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display mt-2 text-3xl font-bold text-navy sm:text-4xl">What the customer sees</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-muted">
                After booking, the visitor can check their enquiry — inspection time,
                status, and what happens next — in their own view.
              </p>
            </div>
            <Link
              href="/customer"
              className="rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
            >
              Open the customer view →
            </Link>
          </div>
          <div className="mt-8 rounded-2xl border border-line bg-base p-6">
            <p className="text-xs font-bold tracking-wide text-muted uppercase">Inspection confirmation</p>
            <p className="font-display mt-2 text-xl font-bold text-navy">Leak repair — Pitched — tiles roof, Leeds</p>
            <p className="mt-1 text-sm text-muted">Tomorrow at 9:00 AM · Booked by Hannah Whitfield · Reference CR-2026-0147</p>
            <ol className="mt-5 space-y-3">
              {[
                { label: "Enquiry received", text: "Sarah sent your details to the Crown Roofing Co team.", done: true },
                { label: "Team contacted you", text: "The team confirmed your inspection time.", done: true },
                { label: "Inspection booked", text: "Your inspection is confirmed — see the details above.", done: true },
              ].map((step) => (
                <li key={step.label} className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step.done ? "bg-navy text-white" : "bg-line text-muted"}`}>
                    {step.done ? "✓" : "·"}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{step.label}</p>
                    <p className="text-sm text-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-xs font-bold tracking-widest text-cyan uppercase">FAQ</p>
        <h2 className="font-display mt-2 text-3xl font-bold text-navy sm:text-4xl">Questions, answered</h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q} className="rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:shadow-md">
              <h3 className="text-base font-bold text-ink">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Demo login — the one place on the site that shows sign-in details */}
      <section id="demo-login" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-8 shadow-xl">
          <p className="text-xs font-bold tracking-widest text-cyan uppercase">Demo login</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-navy">Try the owner inbox</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Sign in as James, the owner of Crown Roofing Co, and see the inbox
            exactly as he sees it — enquiries, bookings, reply-audit scores and
            the follow-up queue.
          </p>
          <dl className="mt-6 space-y-2 rounded-2xl bg-base px-4 py-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="font-bold text-muted">Email</dt>
              <dd className="font-mono font-semibold text-ink">james@crownroofing.co.uk</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="font-bold text-muted">Password</dt>
              <dd className="font-mono font-semibold text-ink">Crown-2026</dd>
            </div>
          </dl>
          <div className="mt-6">
            <DemoLoginButton />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            One click signs you straight into the owner inbox. You can also sign in
            on the inbox page itself with the same details — or sign out from the
            dashboard sidebar at any time.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Checking your own enquiry instead?{" "}
            <Link href="/customer" className="font-bold text-navy underline">Open the customer view →</Link>
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="rounded-3xl bg-navy px-6 py-12 text-center shadow-xl sm:px-12">
          <h2 className="font-display mx-auto max-w-2xl text-3xl font-bold text-white sm:text-4xl">
            Never miss another enquiry.
          </h2>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/80">
            Every visitor answered in seconds, qualified, booked, and handed over —
            while you get on with the work.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="#live-example"
              className="rounded-full bg-cyan px-6 py-3 text-sm font-bold text-navy-deep shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Try the live chat ↓
            </Link>
            <Link
              href="/admin"
              className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              See the owner inbox
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-deep px-4 py-12 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-bold">
              Nosyra <span className="text-cyan">Receptionist</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              The live-chat receptionist for your website — by Nosyra Digital. Answers
              every visitor in seconds, books the appointment, hands over to you.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide uppercase">Nosyra Digital</p>
            <p className="mt-2 text-sm text-white/75">www.nosyradigital.com.ng</p>
            <p className="mt-1 text-sm text-white/75">info@nosyradigital.com.ng</p>
            <p className="mt-1 text-sm text-white/75">+234 705 846 6586 · Lagos, Nigeria</p>
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide uppercase">Pages</p>
            <p className="mt-2 text-sm">
              <Link href="/admin" className="text-white/75 underline hover:text-white">Owner inbox</Link>
            </p>
            <p className="mt-1 text-sm">
              <Link href="/customer" className="text-white/75 underline hover:text-white">Customer view — my enquiry</Link>
            </p>
            <p className="mt-1 text-sm">
              <Link href="#live-example" className="text-white/75 underline hover:text-white">See it working — Crown Roofing Co</Link>
            </p>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-6 text-xs text-white/60 sm:px-6">
          Nosyra Receptionist by Nosyra Digital · The roofing example shows the receptionist
          working for Crown Roofing Co, Leeds.
        </p>
      </footer>

      <FloatingChat />
    </main>
  );
}
