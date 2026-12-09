# Design Brief — Nosyra Receptionist (Product MVP)

**Project:** whatsapp-receptionist-demo (repo slug unchanged)
**Product:** Nosyra Receptionist — Nosyra Digital's live-chat receptionist product. The site sells the product: a visitor who receives the link sees something real they can buy and Nosyra can implement.
**Brand:** Nosyra Digital — navy #16324F, cyan #29B6E8. Text wordmark "Nosyra" (no logo PNG — binary files cannot go through the text-only push).
**Route:** N (Nosyra workflow v3) — FigCraft first, then Next.js, local build gate, GitHub push, Vercel redeploy, live verification.
**Date:** 9 Dec 2026 (rebuild of the 9 Dec WhatsApp/PrimeHomes build)

## Objective

One page that sells the product and proves it in the same visit: a hero explaining what the receptionist does, a live-chat widget working on the page, how it works, the n8n-style workflow canvas, an owner-inbox preview, and a customer view. The live example is a UK roofing company — Crown Roofing Co — shown working inside the product site, not as the site owner.

Success: someone opens the page, reads the hero, taps the chat, gets a natural human-feeling reply from Sarah, books a roof inspection, and sees the handover — without reading any instructions.

## The live example business (inside the product site)

**Crown Roofing Co** — UK roofing company, Leeds / West Yorkshire. Brand kit: `design/brand-kit-crown-roofing.md` (the authority — slate #22262B, brick red #B3402A, amber #E9A426, off-white #F7F4EF, mid grey #6B7280; Oswald headlines uppercase, Inter body; logo `public/crown-roofing-logo.svg`; tagline "Roofs built to last."; plain direct northern tradesman voice). Earlier candidate names were all checked against the web and Companies House and each collided with a real UK firm, so the example uses this verified brand kit instead. Contact details are illustrative: phone 0113 490 0123, email hello@crownroofing.co.uk. Owner: James. Receptionist persona: Sarah. The two brands never mix: Crown colours/fonts belong to the roofing example section and its chat widget; Nosyra navy/cyan belong to the product chrome (header, hero, how-it-works, workflow, footer).

Areas covered: Leeds, Bradford, Huddersfield, Halifax, York, Harrogate.

### Roofing services (GBP, plausible UK prices — verified 9 Dec 2026 against MyBuilder/Checkatrade guides)

- Leak repair — from £180 (minor leak repairs typically £150–£400)
- Guttering & downpipes — from £350 (new gutter systems typically £450–£720)
- Flat roof replacement — from £1,800 (garage flat roofs £800–£1,195; semi-detached flat roofs £2,500–£6,000)
- Full re-roof — from £5,500 (semi-detached re-roofs typically £5,000–£8,000)
- Roof inspection & report — from £95

Chimney and flashing work deliberately has NO price in the list — that is
the strictness the workflow demonstrates: when a visitor asks what a
chimney repair costs, Sarah says she does not know and brings James in
rather than inventing a figure (see "Chat flow" and "Workflow redesign"
below).

No Nosyra prices anywhere on the page. No product pricing anywhere.

## Rules carried into this rebuild (non-negotiable)

- **Live chat only.** No WhatsApp, no SMS anywhere: copy, chat chrome, workflow canvas, how-it-works, footer, admin/customer pages, metadata.
- **No "demo" / "sample" wording anywhere** on the site — copy, badges, buttons, admin/customer pages, footer, metadata. The site reads as a real product. The roofing company is presented as a live example, not labelled as a demo or sample.
- **Human feel.** The receptionist is Sarah, a named person at Crown Roofing Co. Short natural messages, typing-indicator pauses, never says she is AI, a bot, automated, or "artificial intelligence". Hands over in-thread with a natural line ("Let me bring James in — he'll confirm the inspection time").
- **No invented stats or testimonials presented as real.** Claims stay to services, prices, areas.
- UK spelling throughout (organise, colour, etc.).

## Brand tokens (Nosyra)

| Token | Hex | Use |
|---|---|---|
| Navy | #16324F | Primary — header, chat header, buttons, headings |
| Navy deep | #0E2233 | Footer, dark surfaces |
| Cyan | #29B6E8 | Accent — highlights, badges, links, CTA emphasis |
| Amber | #F59E0B | Roofing-example accent only — prices, service badges |
| Base | #F7FAFC | Page background (whiter than the old warm base, per anti-slop note) |
| Surface | #FFFFFF | Cards, chat bubbles |
| Ink | #14232E | Body text |
| Muted | #5B6B78 | Secondary text |
| Line | #E2E8F0 | Borders, dividers |
| Success | #1E7A4C | Confirmation states |

Contrast: navy on white ~12:1; white on navy ~12:1; ink on base ~13:1; cyan on navy ~4.6:1 (large text / badges only). All pass WCAG AA.

### Crown Roofing Co tokens (example section + chat widget only)

| Token | Hex | Use |
|---|---|---|
| Crown slate | #22262B | Example headings, chat header, user bubbles |
| Brick red | #B3402A | Example accent, CTAs, send button, price text |
| Crown amber | #E9A426 | Secondary accent, price badges |
| Crown base | #F7F4EF | Example section background |
| Crown muted | #6B7280 | Example secondary text |

Crown headlines use **Oswald** (600/700, uppercase, tight letter-spacing); Crown body uses Inter.

## Fonts

- Display: **Fraunces** (serif) — product headlines
- Body: **Inter** — everything else
- Crown example headlines: **Oswald** (600/700, uppercase, tight letter-spacing) — example section + chat widget only
- Loaded via CSS `@import` in globals.css. Never `next/font/google`. No binary fonts.

## Pages and sections (in order)

### Public `/` — Nosyra Receptionist

1. **Header** — "Nosyra" text wordmark + "Receptionist" mark, nav (See it working, How it works, Workflow, Owner inbox), "Chat now" CTA.
2. **Hero** — headline "Every visitor answered in seconds." Subhead: the receptionist for your website — greets every visitor, qualifies them, books the appointment, and hands over to you, like a real person. CTAs "Try the live chat" + "See how it works". Roofing photo (Pexels 33404248) on the right with a caption card quoting Sarah's chat line.
3. **See it working — Crown Roofing Co** — the live example: Crown logo, services grid with £ prices, areas covered, and the working live-chat widget (inline, Crown colours/fonts). The widget is Sarah at Crown Roofing Co. Floating launcher button (bottom-right, opens the same chat as a panel) is also live on every page.
4. **How it works** — 4 steps: (1) Add one embed script to your website → (2) Sarah answers only from your real data — if she doesn't know, she says so, never guesses → (3) Nothing is booked until you confirm it in writing, and the booking is only created when the calendar writes it, with the booking reference the calendar returns → (4) Every reply is checked before it is sent; anything unsure goes to you, and every conversation is scored. No phone numbers as a channel, no WhatsApp Cloud API, no SMS.
5. **Workflow canvas (n8n style)** — dark dotted canvas, five labelled lanes (see "Workflow redesign" below): Intake → The Brain (strict rules) → Gates (deterministic) → Reply Audit → Handover & Follow-up. Under the canvas, a tools band names how it is built in plain language: n8n (AI Agent + Guardrails nodes, human-review step), a real calendar, and a reply audit (LLM judge) scoring every reply against a written rubric.
6. **What the owner sees** — preview strip of the owner inbox (links to `/admin`).
7. **Customer view** — preview + link to `/customer` (enquiry status + inspection confirmation timeline).
8. **Footer** — Nosyra Digital: www.nosyradigital.com.ng · info@nosyradigital.com.ng · +234 705 846 6586. Links to owner inbox and customer view.

### Owner `/admin`

Sign-in (email + password; credentials in the handover report only, never on the page). Inbox of enquiries captured by the chat (from localStorage): visitor name, phone, booking reference, issue, urgency, roof type, area, service, inspection day/time, status actions (New → Contacted → Inspection booked). KPIs: total enquiries, new, inspections booked, held for review. Seeded with plausible enquiries so the inbox works before anyone chats. **Reply audit view** (below the inbox, and previewed on the sign-in screen): every conversation scored on resolution, accuracy, tone and handover (1–5), with flagged replies held for review — one seeded reply is held (it quoted a chimney price that is not in the price list) and the reply actually sent is shown.

### Customer `/customer`

Sign-in with the name + mobile number used when booking (matches an enquiry in localStorage). Shows the visitor's own enquiry: status, inspection confirmation with the booking reference, and what happens next, as a timeline (Enquiry received → Team contacted you → Inspection booked).

## Chat flow (lib/chat.ts — rewritten for roofing)

Greeting (Sarah) → what's wrong (leak / quote / book an inspection) → triage (urgent leak vs. routine quote: is water coming in now?) → roof type (pitched tile / slate / flat / felt) → area (Leeds / Bradford / Huddersfield / Halifax / York) → book inspection (day + time via date-picker chips) → name → phone → **confirmation gate** (Sarah proposes the booking; the customer confirms in writing — "Yes, book it" — and only then is the booking created, quoting the booking reference the calendar returns, e.g. CR-2026-0147) → booking summary + handover to James in-thread. Direct price questions answered only from the services data; anything outside the script hands over to the team, never invents an answer. **Strictness moment:** ask "How much is a chimney repair?" (a quick-reply chip and a "Things to try" prompt) — chimney work has no price in the services data, so Sarah says she does not have a price and will not guess, and offers to bring James in. Rich message cards for services in-chat. Typing-indicator pauses between replies (~1s).

## Workflow redesign (9 Dec 2026 — replaces the old 6-node straight line)

The product is a strict, smart receptionist system, not an ordinary chat flow. The canvas (`components/WorkflowCanvas.tsx`) is now five labelled lanes on the dark dotted canvas:

- **Lane 1 — Intake:** website visitor message → intent + urgency detection (emergency leak vs. quote vs. general) → visitor details captured (name, postcode, roof problem).
- **Lane 2 — The Brain (strict rules):** the receptionist agent answers ONLY from the business's real data (services, prices, areas). Hard rules: never invent a price, a time slot, or an availability; if it does not know, it says so and checks with the owner — never guesses.
- **Lane 3 — Gates (deterministic — the agent does not decide these):** pre-action authorisation before any booking or quote is created; the agent proposes a date and time, the customer confirms in writing, and the booking is only created after a real calendar write succeeds — the confirmation quotes the booking reference returned by the calendar, never words the model made up. No double-booking, no booking that was never written down.
- **Lane 4 — Reply Audit (what makes it more than a chat flow):** every reply passes a guardrail check BEFORE it reaches the customer — facts checked against business data, tone checked against the brand voice, policy checked (no invented offers, no promises the business cannot keep). Low-confidence or flagged replies are held for human review instead of being sent. Every completed conversation is scored on four axes — resolution, accuracy, tone, handover correctness — and the owner gets an audit view in `/admin` showing scores and flagged replies (`lib/audit.ts`).
- **Lane 5 — Handover & Follow-up:** human takeover inside the same thread at any point (customer asks, emergency, or the agent is unsure), with the full conversation handed to the owner; automated follow-up that chases quiet quotes; owner alerts for emergencies and bookings.

**Tools named on the page (how it is built, in plain language):** n8n for the workflow (AI Agent node, Guardrails node, human-review step), calendar for real availability, and an LLM-judge audit layer that scores every reply against a written rubric. No jargon dumps.

## Photos (Phase 4)

- Hero / live-example photo: Pexels 33404248, professional roofer installing shingles, 6359×4239, HTTP 200 verified 9 Dec 2026 (413,932 bytes), downloaded locally to `design/references/roofing-hero-33404248.jpg`.
- Second photo in the live-example section: Pexels 31771166, roofer working on a new house roof, HTTP 200 verified 9 Dec 2026 (442,919 bytes), downloaded locally to `design/references/roofing-roofer-31771166.jpg`.
- The old house photo (Pexels 323780) and `public/images/hero-house.jpg` are deleted in this rebuild — never reused.
- Chat avatars: no photos — initials/monogram only.

## Flows

- Chat: greet → issue → urgency triage → roof type → area → inspection booking (day/time chips) → name → phone → confirmation gate (customer confirms in writing) → booking created with the calendar reference → summary + handover. Every step works from quick-reply chips and free text. The chimney-price moment demonstrates the hard rule: no price in the data means no invented price.
- Floating launcher (bottom-right) opens the chat as a panel; the inline chat section on the page runs the same flow.
- Booking confirmation appears as a card inside the chat and in `/customer` (with the booking reference); the `/admin` inbox updates from the same stored data.
- All modals/popups: Esc, backdrop click, close button, focus trap, full-screen sheet on mobile.

## Out of scope

- Live connection to a real chat backend (the widget runs scripted replies in the browser).
- Payments or deposits.
- Multi-language replies.

## Reference log (Phase 1)

Prior build's references in `design/references/REFERENCES.md` (11 refs, 6 source types, 5 winners) — patterns carried forward: light base, photo-first hero, serif headlines, service menu as a price list, Cal.com-style date/time picker, dark dotted workflow canvas, restrained admin palette. Direction for this rebuild: navy product chrome, cyan accent, white base, roofing photo as the example imagery, chat widget as the centrepiece.

## Gate checklist (Part 1 — this rebuild)

- [x] Brief rewritten (this file), brand tokens and fonts named (Nosyra navy/cyan)
- [x] Reference research carried forward (REFERENCES.md) + direction stated above
- [x] Niche prices verified against UK cost guides (MyBuilder/Checkatrade, 9 Dec 2026)
- [x] Example brand: Crown Roofing Co, per the verified brand kit (`design/brand-kit-crown-roofing.md`); earlier candidate names all collided with real UK firms
- [x] Photos verified (Pexels 33404248 + 31771166, HTTP 200) and downloaded locally
- [ ] FigCraft design built (`design/nosyra-receptionist.figcraft`) — product homepage + live-example widget (built 9 Dec for the previous example name; text layers still carry the earlier name — re-export if the design file must match the live Crown brand)
- [x] Tokens exported from FigCraft in Tailwind format (`design/tokens-tailwind-nosyra.css`)

## Gate checklist (Part 2 — Development)

- [x] Chat engine `lib/chat.ts` rewritten for roofing (greet → issue → urgency → roof type → area → day → time → name → phone → summary + handover); end-to-end smoke-tested in Node 9 Dec (full booking journey, price answer from services data, handover)
- [x] `lib/services.ts` replaces `lib/listings.ts` (roofing services, £ prices); `lib/store.ts` re-shaped (inspection statuses)
- [x] `components/ChatSim.tsx` re-skinned as a website live-chat widget (Sarah header, online dot, service cards, no phone chrome, no WhatsApp green) + floating launcher (`components/FloatingChat.tsx`)
- [x] `components/WorkflowCanvas.tsx` re-labelled (Website Visitor → Live Chat Receptionist → Get Services / Book Inspection / Qualify Job → Booking Confirmed + Handover to Owner)
- [x] Pages: `/` (product hero, live example + chat, how-it-works, workflow canvas, owner-inbox preview, customer view, footer), `/admin` (owner inbox, sign-in, New → Contacted → Inspection booked), `/customer` (enquiry status + inspection timeline, name+phone sign-in)
- [x] `public/images/hero-house.jpg` deleted; no reference to Pexels 323780 anywhere
- [x] Zero occurrences (case-insensitive) of: demo, sample, whatsapp, sms, "artificial intelligence", bot, "I am an AI" in served HTML — verified live 9 Dec on all three routes. Note: the stock Next.js 404 template embeds "Roboto" (contains "bot"), so a custom `app/not-found.tsx` was added to remove it.
- [x] Local build passes — `npm install` + `npm run build` (9 Dec, after the Crown rebrand)
- [x] GitHub push to the same repo (text files only; commit `03aa66a1`), plus deletion of stale `lib/listings.ts` and `components/ListingCard.tsx` (commits `12d94736`, `b3573a62`)
- [x] Vercel auto-deployed the push (project auto-deploys on GitHub push); latest deployment READY at head `b3573a62`, production, protection off
- [x] Live verification 9 Dec: `/`, `/admin`, `/customer` all 200, no login wall; hero image 200; logo SVG 200; grep checks pass on all three routes; widget + canvas sections present in served HTML
- [x] Crown rebrand (9 Dec, after the first rebuild): Crown Roofing Co per `design/brand-kit-crown-roofing.md` — slate #22262B, brick #B3402A, amber #E9A426, off-white #F7F4EF, Oswald headlines, logo `public/crown-roofing-logo.svg` (200 live). The brand-kit file itself is design reference only and was NOT pushed (it contains the old name once).
- [x] Workflow redesign (9 Dec): five-lane canvas (`components/WorkflowCanvas.tsx`), confirmation gate + calendar booking reference in `lib/chat.ts`, unknown-price strictness moment (chimney), reply audit (`lib/audit.ts`) with scores + held reply in `/admin`, tools named on the page (n8n, calendar, LLM-judge audit) — built, smoke-tested in Node (17 checks), pushed (commit `1cb0b62f`), auto-deployed READY (`dpl_4CTyDKzxmXi9UA7weqqdbfHmwysR`), live-verified 9 Dec: all three routes 200, hero + logo 200, zero banned terms on all routes, lanes + audit view + tools band present in served HTML

---

## Iteration 2 (9 Dec 2026 — user: "still not well detailed")

### Task 1 — Demo login (user asked for this by name)
- Homepage "Demo login" card (`#demo-login`, nav link too) shows the owner
  credentials (james@crownroofing.co.uk / Crown-2026) and a one-click
  "Sign in as James (owner)" button (`components/DemoLogin.tsx`): sets a
  sessionStorage flag (`lib/auth.ts: ADMIN_AUTH_KEY`) and opens /admin, which
  auto-enters when the flag is present. Sign-out in the dashboard sidebar
  clears the flag. The normal /admin email+password form and the /customer
  name+mobile form still work. This card is the ONE element exempt from the
  no-demo-wording rule. `SIGNIN.md` updated to match.

### Task 2 — Modern SaaS dashboard (/admin rebuild)
- Left sidebar (Overview, Conversations, Bookings, Audit & QA, Follow-ups,
  Settings) with working tab switching; mobile falls back to a top nav.
- KPIs computed from the same enquiries the inbox shows (`lib/weekly.ts`):
  conversations answered, bookings made (confirmed day+time: 3 of 4),
  avg first reply 19 sec (deterministic per-enquiry times in lib/weekly.ts:
  14/21/16/23s), average audit score 4.5/5. The 7-day SVG chart
  (`components/WeeklyChart.tsx`) buckets the same enquiries by creation day,
  so its totals sum exactly to the KPI totals (4 conversations, 3 bookings).
- North-star KPI (Stripe pattern): "Bookings made" is the dark-navy lead
  card with a "See bookings →" drill-down; the other KPI cards drill into
  their tabs the same way.
- Conversation list with per-conversation audit bars and status; one-line
  Intercom-style summary on every conversation row, derived only from the
  enquiry's fields (`lib/transcript.ts: conversationSummary`) — never
  invented detail. Status buttons (Mark contacted / Mark inspection booked)
  still work.
- Held reply (Michael Okafor) with reason, held text and what was sent
  instead. Bookings list with references CR-2026-0147…0150, service,
  day/time, status. Follow-up queue: Tom Bradley (re-roof quote, due
  tomorrow morning) and Michael Okafor (price to confirm, due today once
  James confirms). Settings panel (business name, areas, reply style) saved
  to localStorage.
- Calm default (Linear pattern): quiet Overview, depth one click away; 5–9
  core elements only, no extra chart widgets.

### Task 3 — Enriched /customer and homepage
- /customer: full booking details card, timeline (kept), message history
  (`lib/transcript.ts: transcriptFor` — rebuilt from the enquiry's fields
  and the price list; chimney work gets Sarah's "I don't have a price" line,
  never an invented figure), service details with price (or "price to
  confirm" for Michael), what happens next, contact card (Crown phone/email,
  James).
- Homepage: second example conversation — static Tom Bradley transcript
  panel (full re-roof, from £5,500, Saturday 11:00 AM, CR-2026-0148), NOT a
  second live chat. Features detail section (greeting, qualification,
  triage, booking, handover, follow-up, audit). FAQ (6 questions).
- Detailed workflow lanes: expandable per-lane panels
  (`components/LaneDetails.tsx`) — what the lane does, sub-steps in order,
  the exact rule/guardrail, data used, edge case (unknown price, emergency,
  no reply, failed calendar write), tool behind it (n8n node / calendar /
  LLM-judge), and per-lane numbers traced to the seeded enquiries (4
  conversations scored, 1 reply held; 1 inspection booked, 1 contacted,
  2 new; 3 priced from the list, 1 chimney with no price; first reply 19
  seconds on average).
- "How one booking flows" walkthrough (`components/BookingWalkthrough.tsx`):
  Hannah Whitfield's leak (CR-2026-0147) traced through all five lanes with
  her actual transcript messages, each step shown with its reason, and the
  Gates approval moment rendered as the real message — "Yes, book it" with
  an "Approved — booking created, reference CR-2026-0147" tag.

### Design polish (premium SaaS standard)
- Hero: the real, working live-chat widget under the headline (Linear
  pattern); roofing photo as a band below with Sarah's caption card; proof
  strip (4 conversations answered, 3 inspections with a confirmed time,
  1 reply held — never sent).
- Typography: tightened letter-spacing on headings, larger hero scale,
  tabular numerals on KPIs; consistent section rhythm (py-14/16).
- Cards: subtle shadows + rings, hover lift on service/step/feature/FAQ
  cards, visible cyan focus rings everywhere, `::selection` in cyan.
- Workflow canvas: lane colours now read as Nosyra navy/cyan
  (#29B6E8 / #16324F / #2E86AB / #0F766E / #155E75); cleaner connectors,
  node cards with rings and softer shadows.
- Chat widget: 380px wide on desktop (~600px tall with header and input),
  full-width on mobile; service cards in-chat; day/time collected in-window
  via quick-reply chips (booking state machine unchanged).
- Design references recorded in `design/references/REFERENCES.md` (Iteration
  2 section): Linear, Stripe, Intercom, n8n landing page, chat-widget
  patterns (Conferbot/Hyperleap), Baton (Hairline UI) — all winners, with
  the pattern taken and what was avoided for each.

### Numbers — all traceable to the seeded enquiries
- 4 enquiries; 3 bookings made (CR-2026-0147/0148/0149); 1 inspection booked
  (Hannah), 1 contacted (Tom), 2 new (Priya, Michael).
- Avg first reply 19 sec; average audit score 4.5/5; 3 replies passed,
  1 held (Michael Okafor, chimney price). Follow-ups: 2 (Tom, Michael).
