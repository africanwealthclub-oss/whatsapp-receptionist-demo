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

---

## Iteration 3 — AdminLTE SaaS dashboard reference (9 Dec 2026, /admin rebuild)

Source: https://adminlte.io/blog/saas-dashboard-design-examples/ — "10 Best
SaaS Dashboard Design Examples & Trends (2026)" (AdminLTE). Patterns taken
only — no images, copy, logos, or layouts copied wholesale.

### Winners (9) — applied to /admin

#### W1 — Stripe — tables are the product ★ WINNER
**Pattern:** the dashboard treats tables as the primary interface —
impeccable column alignment, right-aligned numerals, tabular figures, muted
gridlines, drill-downs that never lose your place. One hero metric
visualized; everything else numeric.
**Applied:** Conversations, Bookings, Audit & QA and Follow-ups are now real
`<table>`s (not card stacks) with a shared `TableShell`, uppercase
micro-label headers, right-aligned tabular-numeral score columns, muted
`border-line` gridlines. Booking rows drill down into the same conversation
expanded in the Conversations tab — the drill-down never loses your place.
**Avoid:** inventing a revenue figure — the hero metric stays bookings made.

#### W2 — Attio — AI summaries as a first-class surface ★ WINNER
**Pattern:** "Ask Attio" sits inside the record view — the dashboard
explains the data and proposes the next action. AI output is a designed
component, not a bolted-on chat bubble.
**Applied:** an `AiSummaryBlock` (cyan left border, "AI summary" eyebrow)
inside every expanded conversation row — the one-line summary plus a
suggested next action (`lib/transcript.ts: suggestedNextAction`, derived
only from the enquiry's audit status, booking state and status — never
invented). An overview-level "AI summary — last 7 days" panel composes the
same numbers as the KPIs, so it can never disagree with them.
**Avoid:** AI-written summaries that add facts — ours is a template over
stored fields, same as the Intercom triage line in iteration 2.

#### W3 — Linear — quiet chrome, high density ★ WINNER
**Pattern:** borders, shadows and decoration keep shrinking; hierarchy comes
from type weight and spacing; colour is reserved for state and meaning.
**Applied:** cards went from `rounded-2xl … shadow-sm` to `rounded-xl`
hairline borders with no shadow; hierarchy now comes from the Fraunces
display headings, the 5xl north-star number and spacing. Colour in the
content is state only (amber = needs action, navy = in progress, green =
booked/passed, brick = held).
**Avoid:** Linear's dark-everything chrome — the dashboard stays light with
Nosyra navy as the sidebar/brand chrome.

#### W4 — Plausible — chart restraint ★ WINNER
**Pattern:** one page, one chart, a handful of ranked lists, zero
configuration burden. One meaningful trend chart beats five decorative ones.
**Applied:** exactly one chart kept — the 7-day conversations/bookings SVG
chart on Overview. No new chart was added in this iteration.
**Avoid:** chart junk — no gauges, no gradient fills, no extra widgets.

#### W5 — KPI hierarchy (AdminLTE principles) ★ WINNER
**Pattern:** decide the one number a user must see, give it the top-left
position and the largest type, size everything else down from it. Cap the
KPI count.
**Applied:** "Bookings made" is now `text-5xl` top-left in the navy
north-star card; the three secondary KPIs stay `text-3xl`. Four KPIs total,
unchanged — no new KPI was invented.
**Avoid:** highlighting everything — only the north star is large.

#### W6 — Progressive disclosure (AdminLTE principles) ★ WINNER
**Pattern:** show the minimum needed for the next decision — summary first,
drill-down on demand.
**Applied:** conversation rows show the triage line only; the full detail
(fields, audit bars, held reply, status actions) opens in an expanded row
on click. Audit rows show scores only; the held-reply detail opens on
"Why held?". Bookings rows drill into the conversation.
**Avoid:** burying the primary status — status pills and audit results stay
visible on every row without expanding.

#### W7 — Design the empty state (AdminLTE principles) ★ WINNER
**Pattern:** new accounts see zeros. The best dashboards treat the empty
state as onboarding: what will appear here, one clear action.
**Applied:** one shared `EmptyState` component (title, what will appear,
one clear action) now serves Conversations, Bookings, Audit & QA and
Follow-ups. The Follow-ups empty state now explains what will appear and
offers "See conversations →" instead of bare text.
**Avoid:** blank space or a bare "No bookings yet" line.

#### W8 — Supabase — structural consistency ★ WINNER
**Pattern:** one page template, many tools — consistent page scaffolding
(header, tabs, table) means a user who learns one section has learned them
all.
**Applied:** one shared `PageHeader` (title, one-line description, primary
action on the right) and one `TableShell` now serve all six tabs (Overview,
Conversations, Bookings, Audit & QA, Follow-ups, Settings).
**Avoid:** per-tab bespoke headers and layouts.

#### W9 — Mercury — visual calm builds trust ★ WINNER
**Pattern:** editorial typography, disciplined colour, balance/transaction
views that read like a well-set financial statement. Visual calm builds
trust.
**Applied:** Fraunces editorial display headings across all tab headers,
disciplined colour (navy/cyan chrome, state colours only in data), calm
confident voice in the tab descriptions ("Quotes that went quiet, chased
before they are lost").
**Avoid:** decorative colour in data — brand colour stays in the chrome.

### Chosen direction (iteration 3, 2 lines)
Stripe table-first dashboard with an Attio AI-summary surface on every
record; Linear quiet chrome, Plausible chart restraint and a Mercury-calm
editorial voice — one shared page template across all six tabs, one hero
number top-left, everything else numeric and tabular.

---

## Iteration 4 — User-sent SaaS dashboard designs (9 Dec 2026, /admin redesign)

The user sent five dashboard design images (local files in
`~/workspace/user/media_library/image/`, NOT copied into the repo — the
GitHub push is text-only and the images stay in the media library).
Patterns taken only — no numbers, names, prices, or layouts copied
wholesale. All data stays the seeded enquiries (4 conversations, 3
bookings, 19s avg first reply, 4.5/5 audit score, refs CR-2026-0147…
0150, held reply Michael Okafor).

### Winners (5) — applied to /admin

#### W1 — "Niond" sales analytics dashboard ★ WINNER
**File:** `Sales_Analytics_Dashboard_Design.jpg`
**Pattern:** left sidebar with the user and Log Out at the bottom; pastel
KPI cards (one soft colour per card); teal upgrade card; bar chart;
"More Analysis" link rows; a data table; a right rail with a Daily
Meeting card and a Team Member list.
**Applied:** the whole app now sits in a white rounded container on a
soft grey canvas; the four KPI cards are pastel tints (navy, cyan, amber,
green), one per card, with Bookings made first as the north star; a
"More analysis" card with three drill-down rows (inspection rate, held
replies, follow-ups waiting); a right rail with a "Today's inspections"
card and an Owner card; the sidebar ends with the owner (James) and a
Log Out button.
**Avoid:** copying its numbers, names, prices, or the upgrade upsell —
our sidebar tip card is "How the receptionist is doing", not a paid plan.

#### W2 — "hope" HR dashboard ★ WINNER
**File:** `As_the_day_unwinds__let_s_ponder__can_a_well-designed_HR.jpg`
**Pattern:** dark sidebar, "Welcome Back" greeting, top search bar, KPI
cards with mini sparklines/bars, donut analytic view, calendar panel,
meetings list, upgrade card in the sidebar.
**Applied:** greeting header on Overview ("Good morning/afternoon/
evening, James" + the real en-GB date + search); every KPI card now
carries mini bars drawn from real numbers (per-day totals for
conversations/bookings, seconds per enquiry for first reply, average
audit per enquiry); a bookings calendar panel for the current month with
today highlighted and a dot on every inspection day (computed from the
enquiries' day labels); the sidebar tip card ("How the receptionist is
doing").
**Avoid:** the donut chart and the analytics-view panels — one chart only
(Plausible restraint, iteration 3) still holds.

#### W3 — "Zendenta" sales/clinic dashboard ★ WINNER
**File:** `89649848826288968.jpg`
**Pattern:** grouped sidebar sections, top summary cards, search + date
filter + Export button, data table with status pills and EXPANDABLE rows
showing bill detail sub-rows.
**Applied:** the sidebar nav is now grouped (Main / Work / System);
Conversations and Bookings tables gained a toolbar with search (filters
the rows live), a date-range label ("Last 7 days") and a working Export
CSV button that downloads the current filtered rows; expandable rows
and status pills were already there and are kept.
**Avoid:** copying its reservation/billing content — the rows are our
enquiries and bookings only.

#### W4 — "CloseCRM" billing/settings dashboard ★ WINNER
**File:** `CRM_Billing_Dashboard_UI_Design_for_SaaS_Applications.jpg`
**Pattern:** plan card with price, payment method card, credit-usage
progress bars, billing info card, invoice history table with status
pills and download actions.
**Applied:** "This week" usage progress bars on Overview (conversations
answered, inspections booked, replies passed audit — shares of the
week's enquiries, no money); a "Receptionist status" card on the
Settings tab (Online — answering now, with this week's counts, reply
style and areas); the Bookings table follows the invoice-history
pattern (reference, customer, service, day & time, audit, status, View
action).
**Avoid:** any price, plan tier, payment method or invoice amount — the
product page carries no prices, and the status card carries none either.

#### W5 — "Finexy" finance dashboard ★ WINNER
**File:** `227291112443172973.jpg`
**Pattern:** top tab nav, "Good morning" greeting header, currency/wallet
cards, accent-colour KPI cards, profit/loss bar chart, spending-limit
progress bar, cards row, recent activities table with status pills.
**Applied:** the greeting header with the real date; the Overview
"Recent activities" table (latest conversations with status pills);
follow-up progress bars — one in the Needs attention card on Overview
and one at the top of the Follow-ups tab ("2 of 4 enquiries waiting").
**Avoid:** wallet/currency cards and the profit/loss chart — no money
anywhere in this product; the progress bar tracks follow-ups, not
spending.

### Chosen direction (iteration 4, 2 lines)
Niond pastel KPIs and right rail on a soft grey canvas, hope's greeting +
sparklines + calendar, Zendenta's grouped sidebar and searchable
exportable tables, CloseCRM's usage bars and status card (no prices),
Finexy's greeting and follow-up progress — all on the iteration-3
table-first, one-chart, one-template skeleton, with every number traced
to the seeded enquiries.

### Iteration 5 — compress, responsive, smaller type, list sidebar (9 Dec 2026, user feedback)
**Complaint:** Overview overflowed; type too big; sidebar should be a plain list with icons.
**Root cause found by headless probe (seeded data, 4 widths × 6 tabs):** 10 of 24
combos overflowed horizontally, up to +538px on phone Follow-ups. The tables
themselves were contained by their `overflow-x-auto` cards — the page was
widened by `sr-only` spans inside table header cells: absolutely positioned,
their containing block is the viewport, so they escape the scroll containers
and land at the table's far right edge. Second cause: the phone nav was a
horizontally scrolling strip, and grid children lacked `min-w-0`.
**Fix:** `sr-only` spans in the four table headers replaced with `aria-label`
on the empty `<th>`; Overview grid uses `lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`
with `min-w-0` children; `overflow-x-clip` on `<main>` as a guard; tables
`min-w` 760→640px (Recent 720→600px) with lower-priority columns hidden on
narrow screens (Need <md, Inspection/Service <lg, Summary <lg on Recent);
phone nav wraps instead of scrolling.
**Type scale:** page titles 30→20px, KPI values 30→20px, body/buttons
14→13px, tables 14→12px, table headers 11→10px, card titles 16→13px;
card padding 20→16px, gaps 16→12px, section spacing 24→16px, sidebar
224px (was 256px). KPI grid 4-across from `md`.
**Sidebar:** plain vertical `<ul>` list, one item per line, 14px stroke
icons (grid / chat / calendar / shield-check / clock / sliders / log-out),
small plain uppercase section headings, tip "card" flattened to plain text
under a divider. Desktop list; tablet/phone wraps.
**Verified:** headless Chromium probe (playwright-core, cached Chromium)
at 1440/1024/768/390px × 6 tabs, seeded data, expanded rows open.

### Iteration 6 — Overview summary-only, new pages, pagination, desktop clipping (9 Dec 2026, user feedback)
**Complaint:** Overview still overflowed — "merge there to other pages or create new pages for them, or use further/next pages". Then the rule, made explicit: Overview is a summary page only (greeting, KPI cards, one chart, short AI summary, nothing more); detail text on desktop must be clipped with an ellipsis.
**What moved where:**
- Overview now holds exactly four elements: greeting + date, 4 pastel KPI cards, the one 7-day chart, the short AI summary (clipped to 2 lines). Every KPI card links out with "View all →"; the chart card and the AI summary each carry a "View all →" link.
- Bookings calendar → new Calendar page (sidebar Main): month calendar + "Inspections" list in date order, each opening its conversation. The "Today's inspections" right-rail card folded into that list (soonest first).
- Full recent-activities table → new Activities page (sidebar Main): search + Export CSV, the "This week" usage bars moved here from Overview, full table paginated.
- "Needs attention" card → dropped as a card; its content already lives on Audit & QA (held replies) and Follow-ups (queue). Owner card → dropped; the same phone/email/city/owner facts already sit in Settings → Business details.
- "How one booking flows" walkthrough: checked — it lives on the home page (`app/page.tsx`), never on Overview, so nothing to move.
- "Load enquiries" button moved from the Overview header to the Conversations toolbar.
**Pagination:** shadcn/ui `Pagination` (replaced the hand-rolled `Pager` when the frameworks landed) — 5 rows per page, Previous / Next plus numbered page buttons with an ellipsis when there are more than 5 pages, "Showing A–B of C · Page X of Y". Applied to Conversations, Bookings, Audit & QA, Follow-ups and Activities; page resets to 1 when the search changes, and clamps when a filter shrinks the list. With the 4 seeded enquiries every list shows "Page 1 of 1" — the mechanism is real and takes over as live-chat enquiries arrive.
**Desktop clipping:** summary cells (Conversations, Activities), follow-up action text and the Overview AI summary are clamped to 2 lines with an ellipsis (`line-clamp-2`); full detail appears only in an item's modal. Modal detail (transcript, audit, timeline) stays unclamped.
**Frameworks (both, per the user):** shadcn/ui as the base — `components/ui/` (button, badge, card, table, pagination, input, separator, dialog), copied in as own code; sidebar icons from lucide-react — and Tremor `@tremor/react` 3.18.7 for the KPI cards (`Card` + `Metric` + `Text`), the weekly `BarChart` and the `ProgressBar`s. Tailwind v4 setup: theme tokens in `@theme` in `globals.css`, `@source` for the Tremor dist, `lib/tremor-classes.ts` safelist for the runtime-built colour classes. Tables stay shadcn (one table system); the per-axis audit bars stay custom because Tremor's `BarList` cannot colour a failing axis red.
**Crown rebrand (user correction, same iteration):** /admin wears the client brand's own colours, not Nosyra's — slate `#22262B`, brick red `#B3402A`, amber `#E9A426`, Oswald headlines, Inter body. Sidebar, active states, accents, KPI tints, buttons and links all switched to the Crown palette (pastel tints kept, re-tinted from slate/brick/amber + soft green for success). Nosyra navy/cyan stays on the marketing homepage only. Full kit: `design/brand-kit-crown-roofing.md`.
**Links + modals (user steer, same iteration):** links everywhere — every KPI card and Overview card links out ("View all →"), row names (and booking references) open the item's modal, bookings link to their conversation, the modal cross-links to Audit / booking / follow-up and closes on jump, the Overview AI summary links to the held reply and the follow-up queue, Settings status rows link to their tabs. Detail lives in a shadcn/ui Dialog modal: full transcript (Sarah left, customer right), full audit scores with held reply, and a timeline built from real fields only (received, first-reply seconds, audit, inspection booked, status now). The modal scrolls internally (`max-h-[85vh]`); the page behind never moves. Phone trims that closed the last gap: chart `h-36` below `sm`, content padding `py-3` on phone.
**Sidebar:** 8 items now (Main: Overview, Conversations, Bookings, Activities, Calendar; Work: Audit & QA, Follow-ups; System: Settings) — grouped list with 14px icons, Activities (list icon) and Calendar (calendar-dot icon) added. Note: this passes the dashboard-admin-ui 5–7 top-level guideline; the user's explicit instruction to add the pages to the sidebar wins, grouping keeps it scannable.
**Verified:** fresh headless probe (own script, playwright-core + cached Chromium), seeded data, 4 widths × 8 pages, modal opens on Conversations and Audit & QA. Before (iteration 5 code): Overview 2.21 screens @1440, 2.82 @1024, 3.29 @768, 3.68 @390. After (final build): every page exactly 1.00 screens (900px) at 1440, 1024, 768 and 390 — 0 of 32 page/width combos overflow horizontally and no page scrolls. Modal opens with the full transcript and timeline at all widths and leaves the page height unchanged (900px before and after). Screenshots checked: 1440 Overview, 1440 + 390 modal (Hannah Whitfield, full transcript, audit, timeline). The last 29px gap (Overview @390, 929px) was the chart height — the `h-36` phone trim never landed in the first part-3 pass; the chart stayed `h-44` (176px) until it was fixed, plus the content padding went `py-4` → `py-3` on phone.
**Caveats:** live layout probe could not run against production (sandbox egress blocked) — layout result is from the identical local production build; live verified by status, served HTML and served JS chunk. Demo-login click-through and tab switching remain code/JS-verified only. Search-input placeholder still clips slightly at desktop width (inputs are w-56); the Overview search was removed in this iteration, the remaining inputs share the width. The inspections list on the Calendar page is not paginated (a month's bookings, typically a handful).

### Iteration 7 — short-viewport no-scroll, icon+stats Overview, brand-name chrome (9 Dec 2026, user screenshot)
**Complaint:** the user sent a screenshot of the LIVE Overview page: vertical scrollbar still there, chart cut off at the bottom, too much text. His laptop is 1365×768 — after Chrome UI and the Windows taskbar his real viewport is only ~640px tall. The iteration-6 probe used a 900px viewport and missed it. Two more rules arrived with the screenshot: (1) sidebar menu grouped with collapsible dropdowns (Main / Work / System, chevron, one group open at a time, plain list style with small icons kept); (2) the content-area header fixed/sticky at the top of the content area.
**Rename (user rule):** dashboard chrome is now "Crown Roofing Receptionist" — the Crown Roofing logo (`public/crown-roofing-logo.svg`) in a tile in the sidebar header instead of the "N" mark, "Receptionist" in amber on dark / brick on light. Nosyra's name stays on the marketing homepage ONLY, never in dashboard chrome (same rule as the colours). Applied to the signed-out header, sidebar header, mobile drawer header, /customer header, document titles and CSV export filenames (`crown-roofing-*.csv`). One "Nosyra" string remains in admin code: the internal localStorage key `nosyra-receptionist-settings:v1` (not visible chrome).
**Overview icon+stats (user rule):** KPI cards are icon + big stat + tiny label + "View all →" only — descriptive sublines and sparklines deleted. AI summary is one short line ("Next: …" + links, links `text-xs`). Chart subtitle paragraph removed; chart is flexible-height (`flex-1 min-h-0`, minimum 100px). Two compact summary tables added ("Latest conversations", "Next inspections", 3 rows, 3rd row `xl`-only, hidden below `lg`). No paragraph text on Overview at all.
**Layout (the fix that closed it):** the signed-in layout is a full-height flex column at EVERY width — outer container `h-dvh`, white card `flex-1 min-h-0`, content column `overflow-hidden` — so the page itself can never exceed the viewport; any overage can only scroll inside a tab section, which the probe measures. Page size 3 rows below `lg` (1024px), 5 at `lg` and up. `PageHeader` description hidden below `lg`. Calendar grid side-by-side from `md`; calendar cells put the inspection dot inline beside the number below `sm` (saves a full row-height per week on phones). Settings cards use a short "Status" title and a truncated email below `sm`; phone content padding `py-2.5`.
**Verified:** full headless probe, 5 widths (1440/1365/1024/768/390) × 8 tabs × 2 heights (900 and 640): 0/80 horizontal overflow, 0/80 pages taller than viewport. Run 3 of the full probe: 79/80 — the single fail was 390×640 Settings (section 544/529). Two phone-only trim passes closed it; focused re-probe of that combo plus its neighbours (390×640 Overview, Calendar, Audit; 768×640 Settings; 1024/1440×640 Overview) passed 7/7, and the final check passed 4/4 with every section exactly filling its viewport (533/533 at 390×640, 515/515 at 768×640, 576/576 at desktop 640). All seeded data and numbers unchanged (3 bookings, 4 conversations, 19s, 4.5/5, CR-2026-0147…0150).
**Caveats:** live layout probe could not run against production (sandbox egress blocked) — layout result is from the identical local production build; live verified by status, served HTML and served JS chunk. Demo-login click-through and tab switching remain code/JS-verified only, not clicked in a real browser. Phone viewport verified by headless screenshot only, not a real phone.
**Push history:** first snapshot `9012fa80` (9 Dec 2026, app/admin/page.tsx + 2 docs) — Vercel build FAILED on a type error: remote WeeklyChart lacked the `className` prop the new Overview passes (`components/WeeklyChart.tsx` and `app/customer/page.tsx` were missed from that snapshot). Corrective push `e29f7e7195075c2790b194605000300d177d4724` (9 Dec 2026) — those two files only, commit "Iteration 7 fix: push WeeklyChart className prop and /customer Crown rename (missed from first snapshot)". Vercel rebuilt READY on the corrective push; live verified (home /admin /customer 200, zero WhatsApp/SMS wording, zero "Nosyra Receptionist" in served admin code, "Crown Roofing Receptionist" + Crown logo live on /admin).

### Iteration 8 — the four unique features (9 Dec 2026, user chose 1/3/4/5 — NOT 2 Deposit-at-booking, deferred)
**Research (before build):** every AI receptionist competitor (Smith.ai, Ruby, Goodcall, Rosie, Retell, etc.) is inbound-answering only — none owns the diary after booking, none remembers the customer, none closes the post-job loop. The four chosen features are the ones that close those gaps, and each one is built inside the strict workflow (never invent, confirm in writing, audit every reply) — not as a side panel.
**1. Waiting List + Gap Filler:** new `lib/features.ts` (`WaitingEntry`, `FreedSlot`, localStorage `crown-receptionist-waiting:v1`). When a booking is cancelled or a customer no-shows, the freed slot is offered to the waiting list in priority order; first to confirm in writing gets it; the calendar write returns the booking reference. Admin "Waiting list" tab (Work group): freed-slot cards on top (available → Offer to next in line; offered → the exact offer text + Record confirmation; filled → reference) and a paginated waiting table (Customer, Service, Priority, Waiting since, Status, action). Seeded example, visible on first load: Saturday 11:00 AM cancelled slot offered to Daniel Osei, confirmed in writing, calendar write `CR-2026-0151`; a second freed slot (Tomorrow 2:00 PM) is available to offer. Overview AI summary gains a "freed slots to offer →" link when a slot is available.
**2. Customer Memory:** `customerRecordFor(name, phone)` in `lib/features.ts` builds a record from the seeded enquiries' real data only — never invented history (name, phone, area, visits, last service, last price, last visit). In the live chat, after the phone stage, a matching returning visitor is greeted with their history ("Welcome back — we fixed your guttering in March."). In /admin the detail modal shows the record under "Customer memory"; the customer portal shows "you've had N visits with us — welcome back" when visits > 1. Seeded records: Hannah Whitfield (2 visits, guttering, £145, March 2026), Tom Bradley (2 visits, re-roof, £5,500), Daniel Osei (2 visits, flat roof, £1,800), Michael Okafor (1 visit, roof inspection, £65, October 2026).
**3. The Job Loop:** `jobLoopStepFor(enquiry)` — seeded loop step when the owner advanced it, else derived (today's inspection → "Van on the way", otherwise "Booked"). States: Booked → Van on the way → Job done → Review asked. Shown as a LoopPill column in Bookings and Activities, as an advance-able section in the detail modal (advance buttons only ever move forward; "Job done" reveals the review ask itself, never invented review content), and as extra timeline steps in /customer (van on the way / job done / review asked). `advanceJobLoop` persists to localStorage `crown-receptionist-job-loop:v1`.
**4. Quote Builder in chat:** `lib/chat.ts` gains a `"quote"` stage — when a visitor asks for a written quote (or after booking confirmation), Sarah builds it from the REAL price list (`buildQuote`) and it is created awaiting owner approval; the owner approves before it goes (held for approval, audit-checked like the held reply). Never invents a price: a quote is refused when the service has no price in the list ("Sorry, chimney repairs aren't on our price list…"). Admin "Quotes" tab (Work group): paginated table (Quote, Customer, Service, Amount, Audit, Status, next action) with the draft → Submit for approval → awaiting-owner → Approve & send → sent → Mark accepted → accepted chain; row opens `QuoteModal` (items, total, exact wording, audit note, "View conversation →" cross-link). Seeded quotes Q-2026-0001…0004 (Tom Bradley £5,500 awaiting-owner; Priya Sharma £1,800 sent; Hannah Whitfield £180 accepted; Daniel Osei £1,800 draft). Homepage: "Seven jobs" → "Eleven jobs", four new feature cards (Waiting list, Customer memory, Job loop, Quote builder) and a quote TRY_IDEA.
**Residual fixed (from iteration 7):** the shared HTML shell still carried "Nosyra Receptionist" in the layout `<title>` and a "Back to Nosyra Receptionist" link (from `app/layout.tsx` / `app/not-found.tsx`). Fixed with per-route metadata: new `app/admin/layout.tsx` ("Crown Roofing Receptionist — Owner dashboard") and `app/customer/layout.tsx` ("Crown Roofing Receptionist — My enquiry"); the not-found link now reads "Back to the home page". Root `app/layout.tsx` metadata is unchanged — the marketing homepage keeps Nosyra branding.
**Push status:** PUSHED LIVE 10 Dec 2026 ~07:25 WAT (user approved "Push it live now" in chat). The first attempt on 9 Dec ~22:37 WAT timed out waiting for approval (`approval_expired`, approval `connector-attempt-3417c9cb998f4d0ae6ae03129edf568c996a4cbc27919e04f4abb9be03c574b0`); the retry re-derived the manifest (57 text files, `/tmp/iteration8-manifest.txt`; binaries PNG/JPG/.figcraft excluded as before, plus local build artifact `tsconfig.tsbuildinfo`), re-checked remote head `e29f7e71` (no other writer), spot-checked one unchanged remote file (`lib/services.ts` byte-identical to local — no divergence), and pushed with the user's fresh approval. New commit `6a092aad43ac04d1564529e4b429b6305d3930b4` ("Iteration 8: Waiting List + Gap Filler, Customer Memory, Job Loop, Quote Builder; per-route Crown titles; unified booking-reference counter"). Vercel deployment `dpl_DVcwbDpJaLqEsJ93UGBtkKvaXXpP` for that commit reached READY. Live verified 10 Dec: `/` `/admin` `/customer` all 200; zero "whatsapp"/"sms" in served HTML (the one "WhatsApp" in a JS chunk is a bot user-agent regex in framework code, not product copy; zero "sms" anywhere); zero "Nosyra Receptionist" in admin/customer served HTML, JS chunks and titles ("Crown Roofing Receptionist — Owner dashboard" / "— My enquiry"); homepage shows "Eleven jobs" with all four feature cards; seeded data intact in served JS (CR-2026-0147…0151, Q-2026-0001…0004); 404 link reads "Back to the home page". Headless probe (fresh script, playwright-core + cached Chromium, local production build identical to the deploy): 367/368 — all 10 admin tabs × 5 widths (1440/1365/1024/768/390) × 2 heights (900/640) pass no-overflow/no-scroll with seeded data loaded; click-throughs pass (demo login → /admin; waiting-list offer to Grace → record confirmation → filled CR-2026-0152; Q-2026-0001 approve & send → sent; Hannah modal shows Customer record + loop advances to "Van on the way" with page height unchanged; 7-turn chat quote flow builds a written quote awaiting approval). Probe notes: /admin gates on sessionStorage auth (demo-login flag); "Load enquiries" lives on the Conversations tab; the waiting-list offer button reads "Offer to {firstName} →" and "Record confirmation" only appears after offering; chat sends are ignored while Sarah is typing (send() returns early when typing is true — wait for the typing dots to clear between sends); modal headings render uppercase so match case-insensitively. RESIDUAL (10 Dec): `/customer` at 390×640 is 652px tall, 12px over the viewport — no single element overflows, it is the wrapper's bottom padding plus the new Job Loop timeline steps; the page is `min-h-screen` (not the dashboard's `h-dvh` rule) so it scrolls slightly on the smallest phone. Not fixed in this push; one-line candidate is trimming the customer content wrapper's bottom padding below `sm`. The sync-record JSON was NOT edited (per instruction); the SHA lives here instead.
**Reference-counter fix found by the probe:** `nextBookingReference()` (chat bookings) counted stored enquiries only, while `nextWaitingReference()` (waiting-list fills) took max+1 — the two issuers could hand out the same reference (a chat booking after a fill would re-issue Daniel Osei's CR-2026-0151). Fixed in `lib/store.ts`: one unified counter, max+1 across seeded enquiries, stored enquiries and waiting-list booked references; `nextWaitingReference()` in `lib/features.ts` now delegates to it.
**Quote-flow fix found by the probe:** the direct-price branch in `lib/chat.ts` answered "I need a quote for a flat roof" without recording the service or the quote intent, so the written-quote flow was unreachable on the most natural visitor phrasing (the area stage needs `s.service` set). Fixed: when the message asks for a quote at the issue stage, the branch now records `s.issue = "quote"` and `s.service` from the named service before re-asking. The chimney strictness demo is untouched (no "quote" word, no priced service → still "I don't have a price for that one").

## Iteration 9 — Finexy restyle (10 Dec 2026, user asked same morning)

The user sent the Finexy reference again ("the scroll bar on the side bar i dont like it… there should be header in the contnent dahbaor… the design not well suitabale yet… make the text small") and then three follow-ups narrowing the header: drop the long title, drop the word "Receptionist" from the chrome, and drop the SVG logo (the roof-peak logo does not fit the dashboard).
**Changes:** sidebar `overflow-hidden` (never scrolls) with tighter spacing (12px text/icons, `py-1.5` items); one shared content header on every tab — greeting ("Good morning, James" + date + 7-day range), owner chip, top-tabs pill row for all ten sections (active = slate pill, scrolls sideways with no visible scrollbar); per-tab PageHeader titles/descriptions removed; type scale one step down (titles/KPI 18px, body/buttons 12px, tables 11px, table headers 9px); `components/WeeklyChart.tsx` rewritten from Tremor BarChart to pure-div grouped bars in the Finexy Profit-and-Loss style (slate conversations, amber bookings, rounded tops, light grid, legend in the card header, seeded data only); white cards `rounded-2xl` + soft `shadow-sm`; sidebar header is the "C" monogram (brick rounded square, white C) + "Crown Roofing Co." — no SVG logo, no "Receptionist" line; browser titles just "Crown Roofing Co." (metadata + `document.title` in both layouts); /customer portal same monogram header/short title, chrome moved from Nosyra navy to Crown slate, type scale down, bottom padding trimmed below `sm` — fixing the iteration-8 residual (/customer 390×640 was 652px, 12px over). Marketing homepage untouched (keeps "Nosyra Receptionist" + SVG logo). `design/DASHBOARD_DESIGN_SYSTEM.md` updated (§1 monogram/titles, §2 type scale, §3 sidebar no-scroll, §4 chart, §8 shared header, §13 checklist, §15 iteration 9).
**Verification (local production build, fresh probe script, playwright-core + cached Chromium):** 988/988 — all 10 admin tabs × 5 widths (1440/1365/1024/768/390) × 2 heights (900/640) pass no-horizontal-overflow + fits-viewport-height + sidebar no-scrollbar + header checks (title "Crown Roofing Co.", short greeting, 10 top tabs, no "Receptionist" in sidebar/header, no logo `<img>` in /admin or /customer chrome); /customer fits at 390×640 (residual fixed); click-throughs pass (demo login → /admin; waiting-list offer → record confirmation → filled CR-2026-0152; Q-2026-0001 approve & send → sent; Hannah modal shows Customer record + loop advances to "Van on the way" with page height unchanged; 7-turn chat quote flow builds a written quote awaiting approval). Probe fixes vs iteration 8: the probe sets the demo-login sessionStorage flag via `addInitScript` (a fresh browser shows the sign-in page); tab buttons matched by label prefix (Follow-ups carries a count badge); modal headings matched case-insensitively (they render uppercase); home page only checked for horizontal overflow (it is a scrolling marketing page by design); chat sends wait for the `.typing-dot` elements to clear; the chat quote sequence is quote-for-flat-roof → "I need a quote" → "Flat roof" → "Leeds" → "Yes, send it please" → name → phone (the price answer keeps the stage at "issue"). The sync-record JSON was NOT edited (per instruction); the SHA lives here instead.
**Push status:** PUSHED LIVE 10 Dec 2026 (user approval on the push card). New commit `e5b7b42ebf2aa52858349d173348f8ea371251bc` ("Iteration 9: Finexy restyle — no-scroll sidebar, shared greeting + top-tabs header, smaller type, grouped bar chart; monogram + short Crown titles; customer 390px fix"). Vercel deployment `dpl_2RG494bekZXbLjZn5vRJyR4wTUzp` for that commit reached READY. Live verified 10 Dec via served HTML/JS: `/` `/admin` `/customer` all 200; zero "whatsapp"/"sms" in served HTML on all three routes; zero "Nosyra Receptionist" and zero "Crown Roofing Receptionist" in admin/customer served HTML and JS chunks; titles are "Crown Roofing Co." on /admin and /customer (homepage keeps "Nosyra Receptionist — the live-chat receptionist for your website"); zero `crown-roofing-logo.svg` references in admin/customer JS chunks; homepage still shows "Eleven jobs"; seeded data intact (CR-2026-0147 in served admin HTML, CR-2026-0151 and Q-2026-0001 in served JS). Headless probe on the identical local production build: 988/988 (see Verification above). Caveat: a live browser smoke check against the production URL was not possible — the sandbox Chromium gets ERR_TUNNEL_CONNECTION_FAILED reaching vercel.app (curl reaches it fine); the live checks above are served-HTML/JS checks, and the layout/click-through verification is against the identical local build.

## Iteration 10 — diary-first rearrange, eight references, two-colour palette, customer mini dashboard, pre-filled sign-ins (10 Dec 2026)

The user asked for the page to be rearranged to look more like the SaaS
dashboards and more unique ("make the page reaarnage to amke it look
laiake thos sass more unquie"). Four steers arrived during the build:
(1) three more references to fold in (Taskly, MeetCraft, ShopWave);
(2) a strict two-colour palette; (3) /customer as a mini dashboard;
(4) pre-filled sign-ins. Eight references total now — layouts/patterns
only, never names, numbers, people, or copy. All data stays the seeded
enquiries.

### New references (3) — applied to /admin and /customer

#### W6 — "Taskly" task-management dashboard ★ WINNER
**File:** `ecb6d49c1ed0cb1d70b16cb4afb8a148.webp`
**Pattern:** status-column task cards with priority pills and due
dates, a calendar panel, meet-schedule and team-chat cards, timer and
notes tiles.
**Applied:** status filter pills on Conversations — All / New /
Contacted / Inspection booked with counts from the search-filtered
list (All 4, New 2, Contacted 1, Inspection booked 1); a separate
`convFiltered` list (Bookings/Activities still share `filtered`);
page resets to 1 on change; empty states handle the filter-only case
("No new conversations", "Clear filter"). The Zendenta expandable
rows land in the Today rail (below), not the data tables — the tables'
detail surface stays the modal (iteration 6 rule) and a table sub-row
would break the 640px no-scroll budget.
**Avoid:** timer/notes tiles — no timer or notes data in this product;
meet-schedule/team-chat cards — the diary already lives in the Today
rail and the team is just James + Sarah.

#### W7 — "MeetCraft" meeting/productivity dashboard ★ WINNER
**File:** `076478f6db4b5f353f55d66add75ce3a.webp`
**Pattern:** "Today's Tasks" and "Today's Meetings" lists, a
"Projects Worked" donut, an Alerts list, upcoming-event cards with
progress bars, recent-template cards.
**Applied:** an Alerts card on the Follow-ups tab (`hidden lg:block`,
compact one-line rows) — the held reply (Michael Okafor, draft held,
never sent → Audit) and the freed slot (Tomorrow 2:00 PM → Waiting).
The Today rail itself is the "Today's Meetings" pattern, diary-first.
**Avoid:** the donut — the hope donut was already avoided (iteration
4) and the one-chart restraint (iteration 3) still holds; recent
templates — no templates in this product; upcoming-event progress
bars — the follow-up progress bars (CloseCRM) already cover this.

#### W8 — "ShopWave" e-commerce dashboard ★ WINNER
**File:** `original-86095f67ee600a4aecca6cf2465919f6.webp`
**Pattern:** paired-number KPI cards (e.g. 210 processing / 109
processed), a "Sales by Country" tile grid, a big "Performance
Overview" bar chart with a hover tooltip, a "Top Product Sales"
list, a "Team Members" list.
**Applied:** paired numbers on the KPI cards (`pair` prop on
`KpiCard`, zero height cost) — Bookings "3 of 4", Conversations
"4 · 1 held", Avg first reply "19 sec · fastest 14s", Audit
"4.5 / 5 · 3 passed"; same on the Audit tab (Average "4.5 / 5 ·
3 passed", Passed "3 of 4", Held "1 · 25%", Pass rate "75% · 3 of
4"). Pair hidden below `sm` (progressive trim). An "Enquiries by
area" tile grid on Bookings (Leeds/Halifax/Bradford/York with counts
from real data; clicking a tile sets the search query to that area,
clicking again clears; 4-across at `sm+`, 2×2 below `sm`). A native
`title` hover tooltip on the WeeklyChart day groups ("Tue 9 Dec: 2
conversations, 1 booking"); day labels shorten below `sm` to "Tue 9".
**Avoid:** "Team Members" — the team is James + Sarah, already in
the sidebar; "Top Product Sales" — no products in this product.

### The signature — diary-first Overview (no reference has this)

Overview is rearranged around the diary. Left column: greeting is in
the shared header; 4 pastel KPI cards with spark bars (Niond/hope HR)
and ShopWave paired numbers, one-line AI summary, two compact summary
tables (`hidden xl:grid` — hidden at `lg` because the rail already
carries the diary), flex-1 bar chart. Right rail
(`aside[aria-label="Today"]`, hidden below `lg`): a dark slate "Today"
hero (today's jobs with Zendenta expandable rows showing area ·
reference · loop label, plus an "Up next" block), a "Freed slot" card
and a "Follow-ups due" card (CloseCRM UsageBar "Chased"). The diary
is the hero, not an afterthought — that is the arrangement no
reference has.

**Rail trims (to fit 640 heights unexpanded AND expanded):** Today
card `p-2`, rows `py-1`, "Up next" a single truncated line, the "Open
calendar →" and "See follow-ups →" footer links dropped, count line
only when no jobs ("No inspections today"), Freed-slot and
Follow-ups cards `p-2`. The Freed-slot card gains an "offered"
branch: "Offered to {name} — waiting for their confirmation" +
Record confirmation button (mirrors the Waiting tab); badge shows
Offered when a slot is offered. Settings trimmed ~12px at 390×640
(grid/form `mt-2.5`→`mt-2`, labels/buttons `mt-1.5`→`mt-1`, saved
note `mt-3`→`mt-2`).

### Two-colour palette (user direction: "just TWO colours — or even one")

SLATE (`#22262B`) and BRICK RED (`#B3402A`) only; everything else is
a tint, shade, or opacity of those two, plus white. Amber (`#E9A426`)
removed entirely — chart bars (conversations slate, bookings brick
red), pills, badges, highlights, buttons, links, icons. Green
(`#1E7A4C`) removed — success/positive states use slate,
warnings/held use brick red (no green for success, no blue, no
orange, no purple anywhere). New tokens: `--color-tint-slate-soft:
#eef0f1`, `--color-tint-brick-soft: #fbeeea`. Neutrals redefined to
the slate family: ink `#1e2124`, muted `#5f6367`, line `#e4e6e7`,
base `#f7f8f9`, canvas `#eceeef`; off-white page `#f7f4ef` kept.
Focus ring `--color-ring` now brick `#b3402a` (also affects the
homepage chat input's focus ring — a side effect to note). Tremor
brand-subtle and dark brand now brick. `--color-crown-amber`,
`--color-success`, `--color-tint-amber`, `--color-tint-green` tokens
remain defined in `app/globals.css` but are unused in dashboard
chrome — except one remnant (see Outstanding below). "C" monogram
unchanged (brick rounded square, white C). Owner-chip "J" avatar is
now slate (`bg-crown-slate`, was amber in iteration 9). Dark rail:
time and "Up next" label use light brick tint `#f3b7a5`; calendar
today dot is white; StatusPill gains a `dark` prop (white-on-slate)
for the rail. Homepage untouched (Nosyra navy/cyan). The Crown amber
still visible on the homepage is product example, not chrome — the
live-example price pill (`app/page.tsx`) and Sarah's avatar
(`components/FloatingChat.tsx`) keep the Crown client brand.

### /customer mini dashboard (user direction)

Restyled with the same dashboard language. Shared header pattern:
"C" monogram + "Crown Roofing Co.", greeting ("Good morning,
Hannah" + date), slim section nav (My booking / Messages with count
badge / Timeline). Summary KPI cards: booking reference
(CR-2026-0147), next inspection (Tomorrow 9:00 AM), service (leak
repair), status (Inspection booked). Job Loop as a visible progress
tracker: Booked → Van on the way → Job done → Review asked, current
step brick, completed slate, with connector line. "What happens
next" lives on the Timeline tab only (it was removed from My booking
after the 390×640 probe found it 120px over); service details
full-width on My booking. Messages tab: transcript with Sarah in a
card whose list scrolls inside its own card — the one deliberate
internal-scroll exception (same pattern as the live chat); the page
itself never scrolls. Timeline tab: timeline steps + next steps +
dark contact card (phone 0113 490 0123, hello@crownroofing.co.uk,
owner James, live chat Sarah). Customer record line kept ("Welcome
back — you've had {n} visits with us" when visits > 1; Hannah has
1 visit so it is hidden for her). Strict two-colour palette, small
text, no "Receptionist" text, no SVG logo, fits one screen height
at all 5 widths × 2 heights (probe-verified).

### Pre-filled sign-ins (user direction: "put the login details pre-filled… so they only need to tap 'Sign in' — no typing")

`/admin` OwnerSignIn pre-filled from the existing
`OWNER_EMAIL`/`OWNER_PASSWORD` constants (the documented demo
credentials in `SIGNIN.md`); `/customer` pre-filled with Hannah
Whitfield / 07700 900123 (the primary demo customer from
`SIGNIN.md`; other demo customers Tom Bradley / 07700 900456,
Priya Sharma / 07700 900789, Michael Okafor / 07700 900321 remain
usable by typing). Both forms show a hint ("The demo details are
already filled in — just tap Sign in / View my enquiry"). Homepage
one-click "Sign in as James (owner)" demo card unchanged. No new
credentials invented; no credentials put anywhere else.

### Verification (local production build, fresh probe script, playwright-core + cached Chromium)

**Probe 567/567, 0 failed** (first run 10 Dec 2026: 560 passed,
7 failed; all 7 fixed and re-probed green). All 10 admin tabs +
/customer at 1440/1365/1024/768/390 × 900/640: no horizontal
overflow, fits viewport height, sidebar no-scrollbar, header
checks, two-colour spot-check on rendered colours; click-throughs
pass (demo login → /admin; waiting-list offer → record
confirmation → filled; Q-2026-0001 approve & send → sent; Hannah
modal shows Customer record + loop advances; 7-turn chat quote
flow builds Q-2026-0005 awaiting approval; pre-filled sign-ins
render filled and sign in). First-run failures and fixes: Overview
1440×640/1365×640 overflow was the LEFT column, not the rail (KPI
pair wrapping at 1365 — "19 sec · fastest 14s" exceeded the card;
summary-table name wrapping at 1365; chart min-height 100). Fixes:
KpiCard pair `hidden sm:inline` + `text-[11px]` + gap-1 + Metric
`whitespace-nowrap`; openLabel hidden below `sm`; chart min-height
100→72 (flex-1 still stretches at 900); table name buttons
`whitespace-nowrap`; "View all conversations →" shortened to "View
conversations →". Overview 390 horizontal overflow (370 vs 350)
was the WeeklyChart day-label min-content chain; fixes: `min-w-0`
on grid/left column/chart card/chart wrapper + short "Tue 9" labels
below `sm`. Customer My booking 390×640 120px over: removed the
"What happens next" card from My booking (Timeline only). Status
pills counts expectation corrected (New 2 / Inspection booked 1 —
Priya is "new").
**Probe diagnosis notes:** first probe run failed broadly because
a stale `next-server` from 07:25 was still bound to port 3100, so
the new server could not bind and the old server served a
rebuilt-underneath `.next` directory (admin JS chunk 400). Fixed by
killing the old server with the `pkill -f "next-serve[r]"` bracket
trick (a plain `pkill -f "next-server"` kills the agent's own shell
via SIGTERM) and starting a fresh `next start -p 3100`. Lesson:
always kill prior probe servers before starting a new one; check
`ps` first. Chat-flow debug: the probe's sends were going to the
live-example inline chat input (first input in the DOM), not the
floating chat; fix is to scope the input to the panel containing
"Close chat". Probe tooling: playwright-core 1.65.2; cached
Chromium build 1234
(`~/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome`),
launch with explicit `executablePath` + `args: ['--no-sandbox']`
(1.65.2 looks for build 1255 by default). Auth flag for probing:
sessionStorage `nosyra-receptionist-admin-auth` = `"1"` via
`addInitScript`. Chat sends are ignored while Sarah is typing —
wait for `.typing-dot` elements to clear before each send. Tab
buttons matched by label prefix (Follow-ups carries a count badge).
Home page is a scrolling marketing page — only its horizontal
overflow is probed. Production server runs on
`http://localhost:3100`. Probe scripts were deleted from the
project tree (`probe-iteration10.mjs`, `diag10c.mjs`); copies remain
in `/tmp` (`/tmp/probe-iteration10.mjs`, `/tmp/probe10.log`,
`/tmp/diag10c.mjs`, `/tmp/diag10c.log`, `/tmp/sweep.py`,
`/tmp/live10/`, `/tmp/live-*.html`).
**Files changed (7, ~202KB):** `app/admin/page.tsx`,
`app/customer/page.tsx`, `components/WeeklyChart.tsx`,
`app/globals.css`, `lib/tremor-classes.ts`,
`components/ui/button.tsx` (comment only),
`components/ui/input.tsx` (comment only). Production build passes
(Next.js 14.2.35; first-load JS: `/` 110 kB, `/admin` 166 kB,
`/customer` 108 kB).
**Push status:** PUSHED LIVE 10 Dec 2026 (user approved the push).
New commit `cfa944299bb9f9fe780a0eaf3625c21118b2ab3e`
("Iteration 10: diary-first Overview with Today rail, two-colour
slate+brick palette, Taskly/MeetCraft/ShopWave patterns, /customer
mini dashboard, pre-filled demo sign-ins"). Vercel deployment
`dpl_CVtGWi1moVpDXt64US1Pn5JxMkR9` for that commit reached READY.
Live verified 10 Dec via served HTML/JS: `/` `/admin` `/customer`
all 200; zero "whatsapp"/"sms" in served HTML on all three routes
(the one "WhatsApp" in a live JS chunk is inside Next.js's own
framework code — the `isBot` user-agent regex, which lists WhatsApp
among bot names — not product copy; zero "sms" anywhere); zero
"Nosyra Receptionist" and zero "Crown Roofing Receptionist" in
admin/customer served HTML, JS chunks and titles ("Nosyra
Receptionist" appears only in the home HTML — title + copy —
correct, the homepage keeps it); titles are "Nosyra Receptionist —
the live-chat receptionist for your website" (home) and "Crown
Roofing Co." (`/admin`, `/customer`); Iteration 10 markers present
in live JS ("Offered to ", "Where your job stands", "already filled
in", "Freed slot"); seeded data intact (CR-2026-0147, Q-2026-0001,
CR-2026-0151). The sync-record JSON was NOT edited (per
instruction); the SHA lives here instead. Pre-push checks: branch
head was `e5b7b42e` (Iteration 9), and `search_code` confirmed
Iteration 10 markers (`tint-brick-soft`, `statusFilter`) absent
remotely — no divergence.
**Outstanding (10 Dec):** (1) amber remnant in dashboard chrome —
`app/globals.css` still sets the keyboard-focus outline and the
text-selection colour inside /admin to `--color-crown-amber`
(`main[data-brand="crown"] :focus-visible` / `::selection`); the
probe's rendered-colour spot-check did not catch it because it only
appears on keyboard focus / text selection. One-line fix: point
both at brick. (2) A live browser smoke check against the
production URL was not possible — the sandbox Chromium gets
ERR_TUNNEL_CONNECTION_FAILED reaching vercel.app (curl reaches it
fine); live checks above are served-HTML/JS checks, and the
layout/click-through verification is against the identical local
build (same caveat as iteration 9). (3) The landing-page SaaS
restyle and two-colour restyle (sections below) are still pending
push — another agent's scope, held until Iteration 10 landed.

## Landing-page SaaS restyle — PENDING PUSH (10 Dec 2026, built alongside Iteration 10)

**Status:** built and verified locally, NOT pushed. Remote head is still `e5b7b42e` (Iteration 9) — the Iteration 10 dashboard commit had not landed when this was finished, so per the brief the push was held for the parent to coordinate after Iteration 10.
**Files to push (landing only):** `app/page.tsx`, `components/DashboardScreenshot.ts` (new). Do NOT include any `app/admin/`, `app/customer/` or `lib/` files with this commit — those belong to Iteration 10.
**Commit message:** "Landing page: SaaS-style restyle (nav, hero, proof strip, features, workflow, FAQ, CTA)"
**What changed (app/page.tsx only):** sticky top nav (Nosyra Receptionist wordmark; Features / How it works / Demo / FAQ links; "Chat now" CTA); centred hero (headline, subhead, two CTAs) with the product preview in a browser-chrome frame; social-proof strip under the hero (real demo numbers only: 19s average first reply, 4.5/5 audit score, 4 conversations, 3 bookings); Relato-style "Without a receptionist / With Sarah" comparison (six items each, real product facts only); eleven-job features grid (numbered 01–11); four-step How it works; 5-lane workflow canvas + lane details kept in full; Hannah Whitfield booking walkthrough kept; Crown Roofing live-example demo kept (services, areas, try-ideas, live ChatSim, Tom Bradley transcript now labelled "Case study — from the live demo"); owner-inbox and customer-view previews kept; FAQ in a two-column grid; Demo login card kept; new final CTA band ("Never miss another enquiry."); footer kept. Telli-led structure (centred headline, hero visual, proof strip, case-study cards), Symmetry-style soft brand-colour shapes behind the hero, Relato comparison. Nosyra navy/cyan branding kept on the homepage; live-chat-only; no product prices; UK spelling, GBP; nothing invented.
**Hero visual — real dashboard screenshot:** the hero image is a genuine screenshot of the Crown Roofing Overview tab, captured headless at 1440px from the local production build via the demo-login flow (demo-login card → /admin → Conversations tab → "Load enquiries" → Overview tab). Embedded as a base64 data URI in `components/DashboardScreenshot.ts` (JPEG 1200w, q~72, 108,218 bytes → 144,292 base64 chars) because the GitHub push route is text-only and binary image files cannot be pushed. Original PNG kept at `/tmp/dashboard-overview-1440.png` (ephemeral — re-capture if lost).
**Verification (local production build, fresh probe `/tmp/probe-landing.mjs`, playwright-core + cached Chromium at `/home/hatch/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome`, server on :3101):** 98/98 — homepage at 1440/1365/1024/768/390: no horizontal overflow; sticky nav + all four nav links + CTA (links intentionally hidden below `md`, wordmark + CTA only at 390px); all sections present (hero, proof strip, comparison, features, how-it-works, workflow, walkthrough, demo, transcript, inbox, customer, FAQ, demo login, final CTA, footer); zero "whatsapp"/"sms" in visible text; hero screenshot renders from the data URI (naturalWidth 1200); live-example chat send + Sarah reply works ("I've got a leak" → triage reply); demo-login card opens /admin. Served HTML contains the data URI (grep count 2). Production build passes (`/` 10 kB, 110 kB first load). Probe notes: innerText returns CSS-uppercased text, so match eyebrow labels case-insensitively; ChatSim's input has no `type` attribute, so select `input:not([type])`; the server must be stopped before rebuilding (fuser -k 3101/tcp — never pkill a pattern that matches your own shell); probe scripts must run from inside the project dir (ESM cannot resolve playwright-core from /tmp) — `.tmp-probe/` was removed after the run.
**Still owed:** push the two files after Iteration 10 lands (re-verify against the new head first), Vercel READY check, live verification (200s, hero screenshot renders on the live homepage, zero WhatsApp/SMS in served HTML).
**Update 10 Dec 2026:** SUBSUMED by the two-colour push below — the SaaS restyle and the two-colour restyle went live in a single commit; this section's files are a subset of that push.

## Landing page two-colour restyle — PENDING PUSH (10 Dec 2026, colour-only pass on the SaaS restyle)

**Status:** built and verified locally, NOT pushed. Remote head checked 10 Dec ~08:47 WAT is still `e5b7b42e` (Iteration 9) — Iteration 10 has not landed, so per the brief the push was held for the parent to coordinate after Iteration 10.
**Files to push (landing only):** `app/page.tsx`, `components/DashboardScreenshot.ts` (unchanged by this pass, still needed), `components/BookingWalkthrough.tsx`, `components/LaneDetails.tsx`, `components/WorkflowCanvas.tsx`. Do NOT include any `app/admin/`, `app/customer/`, `lib/` or `app/globals.css` files with this commit — those belong to Iteration 10.
**Commit message:** "Landing page: two-colour restyle (navy + cyan only)"
**What changed (colour only — no section or copy changes):** strict two-colour palette on all landing-page chrome: Nosyra navy #16324F + cyan #29B6E8, plus white and achromatic neutrals (ink/muted/line/base tints). Removed: amber hero blob (third Symmetry shape deleted, two navy/cyan blobs remain); emerald "live" dot → cyan; browser-frame traffic-light dots (red/yellow/green hexes) → navy / cyan / navy 40%; customer-view check circles `bg-success` → navy; walkthrough "Approved" line `text-success` → navy; WorkflowCanvas lane accents steel blue #2E86AB / teal #0F766E / cyan-800 #155E75 → alternating cyan / navy (lanes 1/3/5 cyan, 2/4 navy), canvas background dark grey #23272E → navy-deep, arrows/marker slate #94A3B8 → white 45%; LaneDetails lane accents same three hues → same alternating cyan/navy; BookingWalkthrough `LANE_ACCENTS` same three hues → same alternating cyan/navy.
**Deliberately UNCHANGED (product example, not chrome):** the hero dashboard screenshot stays exactly as captured (it shows the dashboard's own slate/brick-red two-colour palette — do not recolour the image); the live-example Crown Roofing section keeps its Crown client brand (slate/brick/amber, incl. the `bg-crown-amber/25` service price pill, `text-brick` eyebrows/links, brick Sarah avatar); ChatSim, FloatingChat and the customer chat bubbles (`bg-crown-slate`) keep the Crown client brand — they are the product UI, not landing chrome.
**Verification (isolated copy of the project at /tmp/landing-verify — the live project dir could not be probed cleanly because the Iteration 10 agent was rebuilding .next under the shared servers, causing chunk-load races; fresh probe `probe-landing-twocolour.mjs`, playwright-core + cached Chromium):** 32/32 — homepage at 1440/1365/1024/768/390: no horizontal overflow; hero screenshot renders from the data URI (1200x750); all 14 sections present; zero "whatsapp"/"sms" in visible text; rendered-colour spot-check passes on all chrome outside the demo (every computed colour is navy/cyan/white or an achromatic neutral — checked via hex→oklab conversion, incl. alpha variants); nav + CTA present; live-example chat works (leak → Sarah triage reply); demo-login card opens /admin. Production build passes (`/` 10 kB, 110 kB first load). Visual check: workflow canvas screenshot at `~/workspace/your_files/landing-workflow-twocolour.png` (navy-deep canvas, cyan/navy lane accents, white cards).
**Probe notes:** Tailwind v4 reports alpha-modified colours as oklab — compare triples, not rgb strings. Shared `--color-ink/muted/line/base/canvas` tokens in `app/globals.css` were restyled by Iteration 10 mid-run (ink #14232E→#1e2124, muted #5b6b78→#5f6367, line #e2e8f0→#e4e6e7, base #f7fafc→#f7f8f9, canvas →#eceeef) — all achromatic neutrals, so they stay inside the two-colour rule; the probe's allowed list tracks the current token values. Do NOT edit globals.css from the landing side. The probe script was deleted from the project tree after the run (kept only in the /tmp copy).
**Still owed:** push the five files after Iteration 10 lands (re-verify against the new head first — Iteration 10's globals.css token changes are already in the local tree), Vercel READY check, live verification (200s, hero screenshot renders on the live homepage, zero WhatsApp/SMS in served HTML, chrome two-colour on the live page).
**Push status:** PUSHED LIVE 10 Dec 2026 (coordinated push agent, after Iteration 10 `cfa94429` + docs `2721fc4f` + amber-remnant fix `db64aff1` all landed; remote landing files re-fetched at head `db64aff1` and diffed — remote still the Iteration 10 versions, local carries the restyle; `components/DashboardScreenshot.ts` is new remotely). New commit (SHA filled in by the push agent — see below). Re-verification on the final tree (fresh probe `.tmp-probe/probe-landing.mjs`, playwright-core + cached Chromium, server :3103): 102/102 — homepage at 1440/1365/1024/768/390: no horizontal overflow; all 16 sections present (nav, hero, proof strip, comparison, features, how it works, workflow, walkthrough, live demo, transcript, owner inbox, customer view, FAQ, demo login, final CTA, footer); hero screenshot renders from the data URI (naturalWidth 1200); zero "whatsapp"/"sms" in visible text; rendered-colour spot-check passes on all chrome outside `#live-example` and the FloatingChat widget (every computed colour navy/cyan/white/achromatic — near-white oklab values need an RGB max-min achromaticity test, not HSL saturation, which blows up near white; the FloatingChat "Chat with Sarah" brick button + amber "S" avatar and its emerald dot are Crown product UI, deliberately unchanged); live-example chat works ("I've got a leak" → Sarah triage reply); demo-login card opens /admin. Production build passes (`/` 10 kB, 110 kB first load). Probe script removed after the run; :3103 server stopped. (Probe fixes vs the earlier 32/32 run: case-insensitive section markers — innerText returns CSS-uppercased eyebrows and the nav links hide below `md` — and the achromaticity fix above.)

## Dashboard amber remnant fix — PENDING PUSH (10 Dec 2026)

**Status:** built locally, NOT pushed. Remote head checked 10 Dec ~09:02 WAT is `2721fc4f` (Iteration 10 docs commit, on top of Iteration 10 `cfa94429`) — local `app/globals.css` verified byte-identical to that head before the fix, so this is a clean one-line change on the current head.
**Files to push:** `app/globals.css`, `design/references/REFERENCES.md` (this note).
**Commit message:** "Dashboard: remove amber focus/selection remnant (brick only)"
**What changed (one rule, dashboard only):** Iteration 10 found `app/globals.css` still set the keyboard-focus outline and text-selection colour inside /admin to `--color-crown-amber` (`main[data-brand="crown"] :focus-visible` / `::selection`). Both now point at brick red (`var(--color-brick)` = #B3402A); comment updated to match. The `--color-crown-amber` token itself stays defined — it is still used by the live-example Crown brand on the landing page (`app/page.tsx` service price pill, `FloatingChat` avatar), which is product UI, not dashboard chrome. Nothing under `app/admin/`, `app/customer/` or `lib/` touched.
**Verification (local production build, fresh probe `.tmp-probe/probe-job1.mjs`, playwright-core + cached Chromium, server :3102):** 150/150 — /admin all 10 tabs × 5 widths (1440/1365/1024/768/390) × 2 heights (900/640) + /customer all 3 sections × same grid: no horizontal overflow, fits viewport height, sidebar no-scrollbar; rendered-colour scan of every element (colour/background/border/outline/fill/stroke, oklab→sRGB converted, amber = hue 25–55° with saturation > 0.30) finds zero amber in /admin or /customer chrome; keyboard-focus outline and `::selection` on `main[data-brand="crown"]` compute to brick #B3402A. Production build passes (`/` 10 kB, `/admin` 66.7 kB, `/customer` 8.13 kB). Probe script removed after the run; :3102 server stopped.
**Push status:** PUSHED LIVE 10 Dec 2026. New commit `db64aff1066ec7518669581b3bb4b427813c8091` ("Dashboard: remove amber focus/selection remnant (brick only)"). Vercel deployment `dpl_GAQrFj4tzU6xeyysFwTaCBXMRdu5` for that commit reached READY. Live verified 10 Dec via served HTML/CSS: `/` `/admin` `/customer` all 200; live CSS chunk has `main[data-brand=crown] :focus-visible{outline-color:var(--color-brick)}` and `::selection{background:var(--color-brick)}` with `--color-brick:#b3402a`; zero "crown-amber" in served /admin HTML; seeded CR-2026-0147 present. (The one `crown-amber` string left in the built CSS is the token definition itself, still used by the landing-page Crown product UI.)
