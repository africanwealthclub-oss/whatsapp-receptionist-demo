# Reference Log — WhatsApp AI Receptionist Demo (PrimeHomes Realty sample)

Researched 9 Dec 2026. 11 references from 6 source types. Patterns taken only — no images, copy, logos, or layouts copied wholesale.

**Screenshot note:** as a background subagent I have no live browser, and headless screenshots fail in this VM (same as the Adom Stores rebuild). References are logged here with source URLs and the exact pattern taken from each. A human pass can screenshot the winners into this folder later.

## The references

| # | Source type | Reference | URL |
|---|---|---|---|
| 1 | Product UI / flow builder | ChatSyncs — Real Estate Property Showcase Bot (SkyView Properties) | https://help.chatsyncs.com/docs/use-cases/real-estate-property-showcase-bot |
| 2 | Product UI / template | Landbot — Lead Gen for Real Estate Agencies (WhatsApp chatbot template) | https://webflow.landbot.io/chabot-templates/real-estate-agencies |
| 3 | Product UI / flow builder | VyaparPing — WhatsApp Chatbot Builder (Sunrise Realty example flow) | https://www.vyaparping.com/chatbot-builder |
| 4 | UI flow library | Whimsical — Chat App Design (15 WhatsApp screens wireframed from Mobbin) | https://whimsical.com/templates/chat-app-wireframe |
| 5 | UI flow library | Mobbin — chat/messaging flows (WhatsApp, Telegram, iMessage) | https://mobbin.com/explore/mobile/flows/archiving |
| 6 | Design gallery | Awwwards — Best Real Estate websites collection | https://www.awwwards.com/websites/real-estate/?page=3 |
| 7 | Editorial | toimi.pro — Top 10 Best Real Estate Website Designs 2026 | https://toimi.pro/blog/best-real-estate-website-designs/ |
| 8 | Editorial | videinfra — Best Real Estate Websites: 7 Award-Winning Examples | https://videinfra.com/blog/best-real-estate-websites-examples |
| 9 | Blog / examples | Bellow (BullCRM) — WhatsApp Business Chatbot: 9 Examples by Use Case | https://bullcrm.io/bellow/resources/blog/whatsapp-chatbot-examples |
| 10 | Community | Dribbble — messaging / chat UI search | http://dribbble.com/search/mess |
| 11 | Community | Instagram — UPENDO Real Estate WhatsApp automation (Zambia, local currency) | https://www.instagram.com/reel/Db1IzGlRueA/ |

## Winners (5)

### W1 — ChatSyncs real estate bot flow
**Take:** the flow skeleton. Greet → 3 reply buttons (View properties / Location / Contact sales) → pick type → media → map CTA. Our chat copies this shape: greet → need → qualify → listing card → viewing.
**Avoid:** the "banner image first" welcome — our welcome is text + quick replies, faster on slow connections.

### W2 — Landbot real estate template
**Take:** lead qualification as the product: collect type, city, characteristics, name, contact; send captured data onward. Appointment scheduling inside the chat. "Reply buttons for quick responses" as the core interaction.
**Avoid:** the generic no-code-builder look (purple gradients, stock dashboard chrome).

### W3 — Whimsical / Mobbin WhatsApp wireframes
**Take:** the thread chrome done right — sent/received bubbles in real proportions, date separator, typing indicator, read receipts (grey → blue ticks), input bar with attachment affordance, encryption notice. This is the visual authority for our chat simulation.
**Avoid:** copying WhatsApp's exact green header — our chat header is PrimeHomes burgundy with the PrimeHomes wordmark; green appears only in ticks/online dot.

### W4 — Bellow real estate site-visit booking example
**Take:** the exact 4-step dialogue: which home → when (This weekend / Next week / Just exploring) → send location pin + brochure? → handover. And the handover rule: buyer who wants a visit soon goes to a human; "just exploring" goes to a slower journey.
**Avoid:** nothing — this is the closest flow to ours; adapt the wording to the sample listings.

### W5 — UPENDO Real Estate WhatsApp automation (Instagram reel)
**Take:** the African-market proof. Qualification in local currency (K2,000–K4,000, K10,000–K20,000, K20,000+), city/locality (Ndola, Kitwe, Lusaka), property type (Apartment/Flat, Villa/House, Plot), bedrooms, possession timeline, purpose (self use / investment) — then "Top Matching Properties" results. Our qualification mirrors this: budget in GH₵ → location → type → bedrooms → matching sample listings.
**Avoid:** presenting matched results as a generic list — ours are the 5 fictional sample listings with GH₵ prices.

## Rejected / not winners

- **Awwwards real estate collection (R6):** beautiful, but luxury-brokerage brand theatre (Sotheby's, Compass, 111 West 57th). Wrong register for a Kumasi agency demo — take only "photo-first hero, one dominant headline" and leave the rest.
- **toimi.pro / videinfra (R7, R8):** useful for the page around the chat (Zillow's "search as product" idea → our "chat as product" hero), but portal-scale patterns, not a chat demo.
- **Dribbble (R10):** concepts, not tested UX — visual direction only, never a flow source.
- **Mobbin archive flow (R5):** noted for the chat/messaging pattern library; the Whimsical wireframes (R4) carry the actual thread design.

## Patterns recorded (in words)

- **Hero style:** chat-as-product. The phone with the live chat IS the hero visual; headline states the outcome ("answered in seconds"), not a mood.
- **Section order:** hero (chat visible) → chat simulation (full) → how it works (3 steps) → owner inbox preview → real listings → footer.
- **Chat structure:** navy header with logo + "online" + response-time note; cream chat background; visitor bubbles right (teal-tinted white), assistant bubbles left (white); quick-reply chips above the input; typing indicator (3 dots) before each assistant reply; grey → blue double ticks.
- **Card style:** listing cards inside the chat — navy title, gold price, one-line facts, "View details" + "Book a viewing" actions. Rounded 12px, thin border, no heavy shadow.
- **Type pairing:** Fraunces serif display for headlines (premium property feel), Inter for chat and body. Sentence case everywhere.
- **Colour use:** navy dominates, gold only for prices/badges/checks, teal only for links and chat accents. WhatsApp green confined to ticks and the online dot.
- **Flow structure:** greet → need (3 chips) → budget (GH₵ chips + free text) → location → type/bedrooms → matching listings → viewing day/time → handover summary card → owner inbox.

## Chosen direction (2 lines)

Navy-led, photo-first hero with the live WhatsApp-style chat as the centrepiece; warm off-white page, serif headlines, and the qualification flow copied from the African-market WhatsApp automation pattern (budget in GH₵ → Kumasi location → type → matching sample listings → viewing → handover).

---

## Iteration 2 — SaaS design references (9 Dec 2026, Nosyra Receptionist rebuild)

Researched 9 Dec 2026 for the iteration that added the one-click login, the
SaaS dashboard, detailed workflow lanes, the booking walkthrough and the
premium polish pass. 6 winners from 5 source types. Patterns taken only — no
images, copy, logos, or layouts copied wholesale.

**Screenshot note:** as a background subagent I have no live browser, and
headless screenshots fail in this VM. References are logged here with source
URLs and the exact pattern taken from each. A human pass can screenshot the
winners into this folder later.

### Winners (6) — applied to this build

#### W1 — Linear (linear.app) — calm design ★ WINNER
**Pattern:** highest information density with the lowest visual noise. Real
product UI directly under a concise headline. "Calm default": the default
screen is about doing (the work list); analytics live one click away — keep
the dashboard quiet on the surface and deep underneath.
**Applied:** the hero now shows the real, working live-chat widget under the
headline instead of a photo; /admin opens on a quiet Overview (north-star
number, one chart, needs-attention, latest conversations) with the deep
detail one click away in the sidebar tabs.
**Avoid:** Linear's dark-everything chrome — our dashboard stays light with
Nosyra navy as the accent.

#### W2 — Stripe (stripe.com) — layered data disclosure ★ WINNER
**Pattern:** progressive disclosure. One north-star number front and centre,
then reveal detail on demand.
**Applied:** the dashboard KPI row leads with a dark-navy north-star card —
"Bookings made" — with a "See bookings →" drill-down into the Bookings tab;
the other KPIs drill into their own tabs the same way. Detail is revealed
on demand, never dumped on the overview.
**Avoid:** inventing a revenue figure as the north star — ours is bookings
made (3 of 4 seeded enquiries), traced to the seeded data.

#### W3 — Intercom — customer health at a glance ★ WINNER
**Pattern:** a smart summary on every conversation so the owner can triage
the inbox without opening each one.
**Applied:** every conversation row in /admin carries a one-line summary
("Water coming in now — Leak repair · Pitched — tiles in Leeds. Inspection
Tomorrow at 9:00 AM. Status: Inspection booked."). The summary is derived
only from the enquiry's own fields — service, urgency, area, day/time,
status — never invented detail (`lib/transcript.ts: conversationSummary`).
**Avoid:** AI-written summaries that add facts — ours is a template over
stored fields.

#### W4 — n8n landing page (n8n.io) — the black-box answer ★ WINNER
**Pattern:** the headline answers the AI black-box fear — "AI agents and
workflows you can see and control." The canvas + chat mock lets visitors
FEEL the product instead of reading about it.
**Applied:** the workflow canvas and the live chat are the centrepiece, not
screenshots — the visitor sees the receptionist working (live chat in the
hero and in the example section) and sees the five-lane canvas with
expandable detail panels that show the rules, the data, the edge cases and
the tools behind each lane.
**Avoid:** claiming the workflow runs on a live n8n instance — the page
names n8n as how it is built, plainly.

#### W5 — Chat widget patterns (Conferbot / Hyperleap gallery) ★ WINNER
**Pattern:** structured cards instead of prose when the answer is data;
inline pickers (dates/times collected inside the window, not a redirect);
quick-reply chips; window ~380px wide × 550–600px tall on desktop, full
screen on mobile; same chat, re-skinned by brand colour/type/corners.
**Applied:** the live-chat widget is now 380px wide (~600px tall with header
and input) on desktop and full-width on mobile; service cards inside the
chat present prices as structured cards; day/time are collected inside the
window via quick-reply chips. The existing booking state machine is
unchanged — chips are the picker presentation, not a new flow.
**Avoid:** rebuilding the picker as a calendar popover — the chips already
collect day/time in-window, and the state machine stays as built.

#### W6 — Baton (Hairline UI) AI-automation landing template ★ WINNER
**Pattern:** the hero shows the product finishing a real job by itself;
"every run shows its work" (steps on a clock with reasons beside them);
"it stops and asks" — the human approval moment shown as a real message
with an approve button.
**Applied:** the "How one booking flows" walkthrough traces Hannah
Whitfield's leak (ref CR-2026-0147) through all five lanes, each step
shown with its reason beside it, and the Gates approval moment rendered as
the real message — the customer's "Yes, book it" with an "Approved —
booking created, reference CR-2026-0147" tag.
**Avoid:** staging a fake run — the walkthrough uses the seeded enquiry's
own transcript, rebuilt from its fields.

### Supporting pattern — dashboard density
Dashboards should show 5–9 core elements, not a wall of charts; whitespace
and calm beat data-dense layouts for daily-use tools. Applied: the dashboard
keeps only the elements already briefed (KPIs, one 7-day chart, conversation
list, held reply, bookings, follow-up queue) — no extra chart widgets were
added in this iteration.

### Chosen direction (iteration 2, 2 lines)
Linear-calm dashboard with a Stripe north-star number and Intercom one-line
triage summaries; n8n-style visible workflow with Baton's show-your-work
walkthrough; the live chat (380px, in-window pickers, structured service
cards) as the hero centrepiece — Nosyra navy/cyan product chrome, Crown
slate/brick/amber kept strictly inside the roofing example.
