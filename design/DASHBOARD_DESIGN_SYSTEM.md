# Dashboard Design System & Workflow

Reusable design workflow for the Nosyra Receptionist dashboard — and any other
dashboard built the same way. Follow this file and the dashboard comes out
consistent: same styles, same responsive behaviour, same clipping, same
no-scroll rule.

## 1. Brand tokens — the client brand's own

The dashboard wears the **client brand's own colours, not Nosyra's**.
Nosyra navy `#16324F` / cyan `#29B6E8` belong to the marketing homepage
only (it is Nosyra's product page). The /admin dashboard — the client's
own dashboard — uses the client brand's palette.

Current client brand: **Crown Roofing Co.** — "Roofs built to last."
Full kit: `design/brand-kit-crown-roofing.md`. Logo:
`public/crown-roofing-logo.svg`.

| Token | Value | Use |
|---|---|---|
| Slate (primary) | `#22262B` | Headers, text, sidebar active state |
| Brick red (accent) | `#B3402A` | Accent, links, CTAs, highlights |
| Off-white | `#F7F4EF` | Backgrounds |
| Mid grey | `#6B7280` | Secondary text |
| Page background | `#edf0f3` | Soft grey page background |
| Card surface | `#FFFFFF` | White rounded containers |
| KPI tints | slate / brick tints only | One soft tint per KPI card |

**Amber removed (iteration 10):** the old secondary accent amber
`#E9A426` and the soft green used for success are gone from the
dashboard entirely. **Strict two-colour rule (iteration 10, user
direction — "just TWO colours, or even one"):** the dashboard uses
SLATE `#22262B` and BRICK RED `#B3402A` only. Everything else is a
tint, shade, or opacity of those two, plus white for card
backgrounds. New tokens: `--color-tint-slate-soft: #eef0f1`,
`--color-tint-brick-soft: #fbeeea`. Neutrals are the slate family:
ink `#1e2124`, muted `#5f6367`, line `#e4e6e7`, base `#f7f8f9`,
canvas `#eceeef`; off-white page `#f7f4ef` kept. Success/positive
states use slate, warnings/held use brick red — never green, blue,
orange, or purple for meaning. Focus ring `--color-ring` is brick
`#b3402a`. The "C" monogram is unchanged (brick rounded square,
white C). The owner-chip "J" avatar is slate (was amber in
iteration 9). The chart is slate + brick red only (conversations
slate, bookings brick red). The dark Today rail uses a light brick
tint `#f3b7a5` for time/"Up next" labels and a white calendar dot.
`--color-crown-amber`, `--color-success`, `--color-tint-amber` and
`--color-tint-green` remain defined in `app/globals.css` but are
unused in dashboard chrome — except one known remnant: the
keyboard-focus outline and text-selection colour inside /admin
(`main[data-brand="crown"] :focus-visible` / `::selection`) still
point at `--color-crown-amber` (see §16, outstanding). The Crown
amber that remains on the homepage (live-example price pill, Sarah's
avatar) is product example, not dashboard chrome — leave it.

Fonts: Oswald (headlines, 600/700, uppercase) + Inter (body).
When this workflow is reused for another dashboard, swap this section for
that client's own brand kit — same structure, their colours, their fonts,
their logo. Never carry Nosyra's tokens into a client's dashboard.

**Brand name (iteration 9):** the dashboard chrome is named for the
client brand, never for Nosyra, and never with a long title. The sidebar
header is a "C" monogram — a small rounded square, brick red with a white
C — plus "Crown Roofing Co." No SVG logo in the dashboard (user rule,
iteration 9: the roof-peak logo does not fit the dashboard) and no
"Receptionist" line anywhere in the chrome (sidebar header, page
headers, browser titles). Browser tab titles are just "Crown Roofing
Co." The logo SVG stays on the marketing homepage only. The same
monogram + name is used in the /customer portal header. Nosyra's name
stays on the marketing homepage only — never in dashboard or portal
chrome, never in the tab title. Export filenames use the brand slug too
(`crown-roofing-conversations.csv`).

Typography: Oswald for headlines, Inter for body (per the client brand kit).
No product prices anywhere on a dashboard. No WhatsApp / SMS wording on a
live-chat-only product.

## 2. Type scale (small, detailed — one step down, iteration 9)

| Element | Size |
|---|---|
| Page titles / greeting | 18px |
| KPI values | 18px |
| Card titles | 12px |
| Body / buttons | 12px |
| Table text | 11px |
| Table headers | 9px (uppercase) |
| Micro labels | 9px (uppercase) |

Spacing: card padding 20px → 16px, gaps 16px → 12px, section spacing
24px → 16px, sidebar width 256px → 224px. Search inputs narrow.
KPI grid is 4-across from `md` breakpoint. White cards are
`rounded-2xl` with a soft `shadow-sm` (Finexy polish, iteration 9) on
the warm off-white page background.

## 3. Sidebar — a plain list with icons

- Sidebar navigation is a simple vertical `<ul>`, one item per line.
- Small plain uppercase section headings (Main / Work / System) — not boxes.
- **Grouped dropdowns (iteration 7):** each group is a collapsible
  dropdown — the group header shows with a small chevron, its links are
  hidden until the group is opened, so the sidebar never overflows. Only
  one group is open at a time; the group holding the current tab is always
  opened for you. The chevron rotates 180° when its group is open.
- **No scrollbar, ever (iteration 9):** the sidebar is
  `overflow-hidden`, never `overflow-y-auto`. It must fit the viewport
  at every size (1440/1365/1024/768/390 × 900/640) with room to spare:
  tight spacing (nav items `py-1.5`, 12px text, 12px icons), compact
  brand header (`py-2`), compact tip + owner + log-out block at the
  bottom. If items cannot fit, move them elsewhere — never let the
  sidebar scroll. The mobile drawer keeps `overflow-y-auto` only as a
  safety valve for very short phones.
- No card-style blocks. The tip/help area is plain text under a divider
  (clamped to 2 lines, so the sidebar fits a short viewport).
- Every item has a small 12px stroke icon next to its label
  (Overview = grid, Conversations = chat, Bookings = calendar,
  Activities = list, Calendar = calendar-day, Audit & QA = shield-check,
  Follow-ups = clock, Settings = sliders, Log out = log-out icon).
- Icons come from lucide-react (shadcn/ui's icon set), 12px, currentColor.
  Do not hand-roll inline SVGs for nav icons — the library keeps them
  consistent and the sidebar stays a plain list.
- **Sidebar header (iteration 9):** the "C" monogram (brick rounded
  square, white C) + "Crown Roofing Co." — no SVG logo, no
  "Receptionist" line, no "· Owner dashboard" subtitle line.

## 4. Overview page — summary only, diary-first (iteration 10)

Overview carries NO full details. It is arranged around the diary —
the **"Today" right rail is the hero**, not an afterthought. That is
the signature no reference has. The rail counts as summary, not
detail. It shows only:

1. Greeting header ("Good morning/afternoon/evening, {name}" + real
   date) — in the shared content header (§8), not on the page itself.
2. **Left column:** KPI cards, one-line AI summary, two compact
   summary tables, flex-1 chart.
3. **Right rail** (`aside[aria-label="Today"]`, hidden below `lg`):
   a dark slate "Today" hero card (today's jobs with Zendenta
   expandable rows showing area · reference · loop label, plus a
   one-line "Up next" block), a "Freed slot" card (Gap Filler at a
   glance — available / offered / filled, with the "Offered to
   {name}" branch and Record confirmation button), and a "Follow-ups
   due" card (CloseCRM UsageBar "Chased"). Rail trims that keep it
   inside 640px heights unexpanded AND expanded: Today card `p-2`,
   rows `py-1`, "Up next" a single truncated line, no footer links,
   count line only when no jobs ("No inspections today"), Freed-slot
   and Follow-ups cards `p-2`.
4. KPI cards — **icon + big stat + tiny label + paired number +
   mini spark bars** (iteration 10): one small icon in a tile, the
   big number, the label, a ShopWave paired number (`pair` prop —
   e.g. Bookings "3 of 4", Conversations "4 · 1 held", Avg first
   reply "19 sec · fastest 14s", Audit "4.5 / 5 · 3 passed"; pair
   hidden below `sm`), a tiny spark-bar row drawn from real numbers
   (per-day totals for conversations/bookings, seconds per enquiry
   for first reply, average audit per enquiry), and a "View all →"
   link. No descriptive sublines, no paragraph text. **The
   iteration-7 "no sparklines" rule is superseded here by the
   iteration-10 brief** — spark bars are visuals, not text, and the
   user explicitly asked for the Niond/hope-HR sparkline pattern.
5. A few compact **summary tables** — small rows, numbers, status
   pills (e.g. Latest conversations, Next inspections). `hidden
   xl:grid` — hidden at `lg` because the rail already carries the
   diary; 3rd row `xl`-only. The detail lives on the tabs.
6. Exactly one chart, in a flexible-height card that shrinks to fit —
   a clean grouped bar chart in the Finexy Profit-and-Loss style
   (iteration 9): pure-div bars with rounded tops, light horizontal
   gridlines, tiny y-axis labels, **slate bars for conversations
   answered and brick-red bars for bookings made** (amber removed,
   iteration 10), day labels underneath (short "Tue 9" below `sm`),
   value labels on non-zero bars, native `title` hover tooltip per
   day group ("Tue 9 Dec: 2 conversations, 1 booking", ShopWave).
   The legend (slate/brick swatches) lives in the chart card header,
   next to "View all →". Chart minimum height 72px (was 100px,
   iteration 10 — the flex-1 card still stretches at 900px). All
   values are the seeded enquiry/booking data — never invented
   numbers.
7. An AI summary of **at most one short line**: the suggested next
   action only ("Next: …"), plus its links. No summary paragraph —
   the numbers already live in the KPIs.

No paragraph text on Overview at all. No full tables, no full transcripts,
no calendar, no walkthrough, no audit detail, no long lists. Every card
links out with "View all →" to the page that holds the full detail.

## 5. Tables and lists

- Tables live inside their own card and scroll horizontally *inside the
  card* (`overflow-x-auto` on the card). The page itself never scrolls
  sideways.
- Table minimum width 640px (Recent activities 600px).
- Status pills for states (e.g. Confirmed / Held / Paid / Pending).
- Detail opens in a modal dialog (shadcn/ui Dialog): a row opens the full
  detail — transcript, audit, held reply, timeline — in a centred popup.
  The page behind never moves and the modal scrolls internally.
- **Pagination:** every long list shows a small page size (5 rows per page
  on desktop, **3 rows per page on narrow phones** below 640px width —
  iteration 7, because a 5-row table does not fit a ~640px-tall phone
  screen) with Previous / Next buttons and page numbers ("Page 1 of 2",
  "Next →"). No single page carries the whole list.
- Search + Export CSV on Conversations and Bookings tables.
- Lower-priority columns hide on narrow screens (e.g. Need below `md`,
  Inspection/Service below `lg`, Summary below `lg` on Recent activities,
  Tone/Handover below `lg` on Audit & QA).
- **Status filter pills (iteration 10, Taskly pattern):** the
  Conversations tab has All / New / Contacted / Inspection booked
  pills with counts from the search-filtered list (All 4, New 2,
  Contacted 1, Inspection booked 1). Filtering uses a separate
  `convFiltered` list (Bookings/Activities still share `filtered`);
  page resets to 1 on change; empty states handle the filter-only
  case ("No new conversations", "Clear filter").
- **Enquiries-by-area tiles (iteration 10, ShopWave "Sales by
  Country" pattern):** the Bookings tab has a tile grid
  (Leeds/Halifax/Bradford/York with counts from real data; 4-across
  at `sm+`, 2×2 below `sm`). Clicking a tile sets the search query
  to that area; clicking again clears it.

## 6. Clipping rule — detail is always clipped

Wherever detail text appears (summaries, transcript previews, AI summary
lines, table cell text, activity descriptions), clamp it: truncate with an
ellipsis after a short limit (1–2 lines) instead of letting it expand and
push the page out of shape. The full detail is only seen when the user
opens that item's modal (or its own page).

Technical cause found Dec 9, 2026: hidden `sr-only` spans inside table
header cells escaped their scroll containers and widened the page (up to
+538px on phone). Fix: use `aria-label` on the empty `<th>` instead of
`sr-only` spans, give grid children `min-w-0`, and keep `overflow-x-clip`
on `<main>` as a guard.

## 7. Links and modals

Link generously — every card, row, KPI and summary links somewhere useful:

- Every KPI card links to its tab ("View all →"); every Overview card
  links out to the page that holds the full detail.
- Row titles link to their detail: the customer name (and a booking's
  reference) opens that item's modal. A booking links to its conversation
  ("Conversation →"); a conversation links to its audit entry; a
  follow-up links to its booking.
- Cross-links live in the modal too: "View in Audit →", "View booking →",
  "View follow-up →" (when the enquiry has one) close the modal and jump
  to that tab. The Overview AI summary links to the held reply (Audit)
  and the follow-up queue; Settings status rows link to their tabs.
- Anything with too much detail goes in a modal (shadcn/ui Dialog), never
  dumped on the page: clicking a conversation, booking, audit entry or
  activity opens a centred popup with the full transcript, the full audit
  scores and held reply, and a timeline. Closing it (X, Esc, or the
  scrim) returns to the page. The modal scrolls internally
  (`max-h-[85vh]`, `overflow-y-auto`); the page behind never moves.
- Links are text links (underlined, client-brand colour) or the card/row
  itself — never a bare URL, never a link that leaves the dashboard.

## 8. No-scroll rule

Every dashboard page must fit within **one screen height — no scrolling
down**. Anything that would push a page taller than the viewport gets
paginated to a next page, moved to another page, or clipped — never
scrolled. Verify per tab/page: page height ≤ viewport height.

**Short viewports (iteration 7):** the iteration-6 probe used a 900px-tall
viewport, but the user's laptop is 1365×768 — after Chrome UI and the
Windows taskbar the real viewport is only ~640px tall. The layout must
fit the SHORTER viewport: use flexible heights (flex column, `min-h-0`,
a chart that shrinks) so content adapts to viewport height instead of
assuming 900px. Probe at BOTH 900px and ~640px viewport heights. The
signed-in layout is a full-height flex column at EVERY width (outer
container `h-dvh`, white card `flex-1 min-h-0`, content column
`overflow-hidden`); each tab is a `flex-1 min-h-0` section with
`overflow-y-auto` only as a safety valve — the page itself never
scrolls, and the probe must report internal scrolling too. Target: 0
internal-scroll combos, not just 0 page-overflow combos. Page size is 3
rows below `lg` (1024px) and 5 at `lg` and up; the `PageHeader`
description is hidden below `lg`; the Calendar grid goes side-by-side
from `md`; Overview summary tables are hidden below `xl` (3rd row
`xl`-only, iteration 10 — the Today rail carries the diary at `lg`);
the chart minimum is 72px (was 100px, iteration 10).

**Content header (iteration 9, Finexy pattern):** one shared header
sits at the top of the content area on EVERY tab — it is rendered once
above the tab sections, not per tab, and never scrolls away. It holds:
(1) the greeting — "Good morning/afternoon/evening, James" (18px) +
the real date and the 7-day range line, (2) an owner chip on the right
(slate "J" avatar — was amber in iteration 9, re-tinted slate by the
iteration-10 two-colour rule — + "James / Owner"), and (3) a row of top tabs for all
ten sections (Overview, Conversations, Bookings, Activities, Calendar,
Audit & QA, Follow-ups, Settings, Waiting list, Quotes) as pills — the
active tab is a dark slate pill, the rest plain text. On narrow screens
the tab row scrolls sideways with no visible scrollbar
(`.scrollbar-none`). There is no per-tab page title or description
anymore — the tab itself is the title. No long title, no "Receptionist"
line in the header.

**Fixed content header (iteration 7, superseded by the shared header
in iteration 9):** the content-area header used to be a per-tab sticky
title row; it is now the single shared greeting + top-tabs header
above, pinned at the top of the content area.

## 9. Responsive breakpoints

| Width | Layout |
|---|---|
| Desktop (≥1024px) | Sidebar + content; Overview gains the "Today" right rail at `lg` (280px at `xl`, 260px at `lg`), hidden below `lg` |
| Tablet (768–1023px) | Sidebar + content, single column |
| Phone (<768px) | Single column; nav wraps into a clean list (no swipe strip); KPI cards 2-per-row; wide tables scroll inside their cards; page never scrolls sideways |

Probe widths to check every time: 1440 / 1365 / 1024 / 768 / 390px, every
tab, detail rows expanded — at BOTH 900px and ~640px viewport heights.
Target: 0 horizontal-overflow combos and every page fitting in one
viewport height with no internal section scrolling.

## 10. Frameworks

Use **both**, together:

- **shadcn/ui** (base) — best overall for Next.js + Tailwind in 2026
  (75k GitHub stars, free MIT). Components are copied into the project as
  your own code (text files — fits a text-only push). Tailwind-native,
  smallest bundle (~577KB), official dashboard blocks (`dashboard-01`)
  give the sidebar list, KPI cards, and paginated tables. Use it for
  layout, sidebar, tables with pagination, and summary cards.
- **Tremor** (dashboard pieces) — purpose-built for dashboards: KPI cards,
  chart wrappers, progress bars, data tables. In this dashboard it is
  `@tremor/react` 3.18.7: KPI cards (`Card` + `Metric` + `Text`, the metric
  size overridden to the 20px type scale), the weekly chart (`BarChart`,
  client-brand hex colours), and progress bars (`ProgressBar`, brand hex
  colours). Tables stay shadcn (one table system), and the per-axis audit
  bars stay custom — Tremor's `BarList` cannot colour a failing axis red.
  Tremor's `ProgressBar` prop type is the palette union but its runtime
  accepts hex (`CustomColor`); the brand hex is cast through with a
  comment. Tailwind v4 setup (the official docs are v3): theme tokens in
  `@theme` in `globals.css` (brand scale mapped to the client palette),
  `@source` pointing at the Tremor dist so its classes are generated, and
  `lib/tremor-classes.ts` listing the dynamic colour classes Tremor builds
  at runtime (`bg-[#...]`, `fill-[#...]`) so Tailwind generates them.

Do NOT use MUI (709KB, CSS-in-JS fights Tailwind, Material look fights
custom branding) or Ant Design (1.3MB, heaviest). Mantine is the fallback
if shadcn blocks do not cover something.

Reference starter for patterns (borrow patterns, do not clone or copy
branding): next-shadcn-dashboard-starter by Kiranism (7.2k stars, MIT,
Next.js + shadcn + Tailwind, data tables with pagination).

## 11. Design references (layout/patterns only)

Never copy their numbers, names, or prices — only layout and patterns.

- **Niond** (sales) — pastel KPI cards, right rail (daily meeting + team list)
- **hope** (HR) — greeting header, KPI sparklines, calendar panel, meetings list
- **Zendenta** (sales) — grouped sidebar, expandable table rows, status pills
- **CloseCRM** (billing) — usage progress bars, invoice-style table
- **Finexy** (finance) — greeting with date, top tabs, recent activities table
- **Taskly** (task management, iteration 10) — status-column task
  cards with priority pills and due dates (→ Conversations status
  filter pills), calendar panel, meet-schedule cards (→ Today rail)
- **MeetCraft** (meetings/productivity, iteration 10) — "Today's
  Tasks" and "Today's Meetings" lists (→ Today rail), Alerts list
  (→ Follow-ups Alerts card), upcoming-event cards with progress
  bars
- **ShopWave** (e-commerce, iteration 10) — paired-number KPI cards
  (→ `pair` on KpiCard), "Sales by Country" tile grid (→ Enquiries
  by area tiles), big bar chart with hover tooltip (→ WeeklyChart
  `title` tooltips)
- **AdminLTE SaaS examples** — tables first, AI summary as a first-class
  surface, quiet chrome, one chart, KPI hierarchy, progressive disclosure,
  empty states, one shared page template

## 12. Data rules

- All numbers and rows stay the seeded data. Never invent a figure, a
  price, or a name to fill a design.
- Keep the demo login working; keep live-chat-only wording; keep prices
  off the page.

## 13. Verification checklist (every iteration)

- [ ] Local build passes
- [ ] Home / admin / customer return 200 live
- [ ] Zero WhatsApp / SMS / sample wording in served HTML
- [ ] Headless probe at 1440 / 1365 / 1024 / 768 / 390px, at 900px AND
  ~640px viewport heights: 0 horizontal-overflow combos
- [ ] Every tab/page height ≤ viewport height (no scroll down), and no
  section scrolling internally either
- [ ] Pagination works (Previous / Next, page numbers); 3 rows/page on
  narrow phones, 5 on desktop
- [ ] Overview shows icons + stats only, one-line AI summary, a few
  summary tables, no paragraph text, with "View all →" links
- [ ] Sidebar groups collapse/expand with chevrons; current tab's group
  always open; sidebar fits a 640px-tall viewport
- [ ] Sidebar never shows a vertical scrollbar at any viewport
  (scrollHeight ≤ clientHeight); sidebar header is the monogram +
  "Crown Roofing Co." only
- [ ] Content header is the shared greeting + top-tabs header on every
  tab; greeting is short; titles are just "Crown Roofing Co."
- [ ] Chart is the Finexy-style grouped bar chart (slate + brick red,
  rounded tops, light grid, legend in the card header, hover tooltip
  per day group), seeded data only
- [ ] Strict two-colour palette (iteration 10): every rendered colour
  in /admin and /customer chrome is slate, brick red, a tint/shade/
  opacity of those two, or white — no amber, no green, no blue, no
  orange, no purple anywhere (spot-check rendered colours; also check
  the keyboard-focus outline and text-selection colour — see §16)
- [ ] Overview is diary-first (iteration 10): "Today" right rail at
  `lg`+ with today's jobs (expandable rows), "Up next", Freed slot
  and Follow-ups due cards; KPI cards carry paired numbers and spark
  bars; summary tables hidden below `xl`
- [ ] /customer is a mini dashboard (iteration 10): monogram header +
  greeting + slim section nav (My booking / Messages / Timeline),
  summary KPI cards, Job Loop progress tracker, Messages transcript
  scrolls inside its own card only, fits one screen height at all
  widths × heights
- [ ] Sign-in forms render pre-filled (iteration 10): /admin with the
  documented owner demo credentials, /customer with Hannah Whitfield
  / 07700 900123; hint text shown; tapping Sign in reaches the
  dashboard / portal
- [ ] Dashboard and portal chrome named for the client brand
  ("Crown Roofing Co."), monogram in the header, zero "Nosyra
  Receptionist" and zero "Receptionist" in the admin served code's
  chrome, zero logo `<img>` in /admin and /customer chrome
- [ ] Modal opens from every row with full transcript, audit and timeline; page height unchanged while open
- [ ] Links everywhere: row names, KPI cards, summary links, modal cross-links, Settings rows
- [ ] Sidebar is a plain list with small icons
- [ ] Seeded data intact (names, refs, KPIs)
- [ ] New features obey the strict workflow: nothing invented, nothing
  sent without written confirmation, every customer-facing reply
  audit-checked; feature state is localStorage-persisted and seeded
  on first load

## 14. The four unique features (iteration 8)

These are the product — the receptionist does what every competitor's
answering service stops at. Each feature lives inside the strict
workflow (§12) and inside the dashboard rules above; none of them adds
a scroll, a paragraph, or a new colour.

- **Waiting List + Gap Filler** — `lib/features.ts` (waiting state,
  `crown-receptionist-waiting:v1`). Admin tab "Waiting list" in the
  Work group. Freed-slot cards on top (available / offered / filled
  with the booking reference), paginated waiting table below
  (Customer, Service, Priority, Waiting since, Status, action).
  Offer goes to the next customer in priority order; first to confirm
  in writing gets it; the calendar write returns the reference.
  Overview AI summary links to it when a slot is available.
- **Customer Memory** — `customerRecordFor(name, phone)` in
  `lib/features.ts`, built from the seeded enquiries' real data only
  — never invented history. The live chat greets a returning visitor
  with their history after the phone stage; the detail modal shows the
  record; the customer portal shows the visits line when visits > 1.
- **The Job Loop** — states Booked → Van on the way → Job done →
  Review asked (`jobLoopStepFor`, `advanceJobLoop`,
  `crown-receptionist-job-loop:v1`). Shown as a LoopPill column in
  Bookings and Activities, as an advance-able section in the detail
  modal (advance buttons only ever move forward; "Job done" reveals
  the review ask itself — never invented review content), and as
  extra timeline steps in the customer portal.
- **Quote Builder** — `"quote"` stage in `lib/chat.ts`, built from the
  real price list (`buildQuote`, `crown-receptionist-quotes:v1`).
  A quote is never sent without the owner's approval (held for
  approval, audit-checked like the held reply). Admin tab "Quotes"
  in the Work group: paginated table with status pills and the
  draft → Submit for approval → awaiting-owner → Approve & send →
  sent → Mark accepted → accepted chain; row opens `QuoteModal`
  (items, total, exact wording, audit note, "View conversation →").
  A service with no price in the list can never get a quote.

## 15. Iteration 9 — Finexy restyle (Dec 10, 2026)

The user sent the Finexy reference again and said the dashboard was
"not well suitable yet", the sidebar scrollbar had to go, the content
bar needed a proper header, and the text was too big. Three follow-ups
in the same morning narrowed the header: drop the long title, drop the
word "Receptionist" from the chrome, and drop the SVG logo — the
roof-peak logo does not fit the dashboard.

- **Sidebar:** `overflow-hidden`, never scrolls. Tighter spacing
  (12px text/icons, `py-1.5` items, compact brand header and bottom
  block). Header is the "C" monogram + "Crown Roofing Co." only.
- **Shared content header:** greeting ("Good morning, James" + date
  + 7-day range), owner chip (amber "J" + James/Owner), and a top-tabs
  pill row for all ten sections (active = slate pill). Rendered once
  above the tab sections on every tab; per-tab PageHeader titles and
  descriptions removed.
- **Type scale one step down:** titles/KPI 18px, body/buttons 12px,
  tables 11px, table headers 9px.
- **Chart:** `components/WeeklyChart.tsx` rewritten from Tremor
  BarChart to pure-div grouped bars in the Finexy Profit-and-Loss
  style — slate conversations, amber bookings, rounded tops, light
  gridlines, legend in the card header. Seeded data only.
- **Cards:** white cards `rounded-2xl` + soft `shadow-sm` on the warm
  off-white page.
- **Chrome naming:** tab titles just "Crown Roofing Co." (metadata +
  `document.title` in both layouts); no "Receptionist" in any visible
  chrome text (sidebar tip says "How Sarah is doing", Settings card
  says "Live chat status"); no logo `<img>` in /admin or /customer.
  The marketing homepage keeps "Nosyra Receptionist" and the SVG logo.
- **Customer portal:** same monogram header and short title; portal
  chrome moved from Nosyra navy to Crown slate; type scale one step
  down; bottom padding trimmed below `sm` — the iteration-8 residual
  (/customer 390×640 was 652px, 12px over) is fixed.
- **Probe notes (iteration 9):** the probe sets the demo-login
  sessionStorage flag via `addInitScript` (a fresh browser shows the
  sign-in page, so the old "Load enquiries" click never ran); tab
  buttons are matched by label prefix (the Follow-ups tab carries a
  count badge); modal headings render uppercase, so match them
  case-insensitively; the home page is a scrolling marketing page —
  only its horizontal overflow is probed; chat sends are ignored while
  Sarah is typing (900ms + stagger), so the probe waits for the
  `.typing-dot` elements to clear before every send; the chat quote
  flow is 7 turns — price answer keeps the stage at "issue", so the
  sequence is quote-for-flat-roof → "I need a quote" → "Flat roof" →
  "Leeds" → "Yes, send it please" → name → phone.

## 16. Iteration 10 — diary-first rearrange, two colours, customer mini dashboard, pre-filled sign-ins (Dec 10, 2026)

The user asked for the page to be rearranged to look more like the
SaaS dashboards and more unique, then sent three more references
(Taskly, MeetCraft, ShopWave), then a strict two-colour direction,
then /customer as a mini dashboard, then pre-filled sign-ins. Full
record: `design/references/REFERENCES.md` (Iteration 10 section).
Live commit `cfa944299bb9f9fe780a0eaf3625c21118b2ab3e`, Vercel
deployment `dpl_CVtGWi1moVpDXt64US1Pn5JxMkR9` READY, headless probe
567/567. Marketing homepage untouched.

- **Diary-first Overview (§4):** the "Today" right rail is the
  signature — dark slate hero with today's jobs (Zendenta
  expandable rows), "Up next", Freed slot and Follow-ups due cards.
  Left column: KPI cards with spark bars + ShopWave paired numbers,
  one-line AI summary, two summary tables (`hidden xl:grid`),
  flex-1 chart (min-height 72px).
- **Two-colour rule (§1):** slate `#22262B` + brick red `#B3402A`
  only, tints/shades/opacity + white. Amber and green removed from
  dashboard chrome. Success = slate, warning/held = brick red.
  Never a third hue for meaning.
- **Three-reference additions (§5, §11):** Taskly status filter
  pills on Conversations; MeetCraft Alerts card on Follow-ups;
  ShopWave paired KPI numbers, Enquiries-by-area tiles on Bookings,
  chart hover tooltips. Deliberately NOT added: MeetCraft donut
  (one-chart restraint), Taskly timer/notes tiles (no such data),
  ShopWave Team Members (team is James + Sarah), MeetCraft Recent
  Templates (no templates). Zendenta expandable rows live in the
  Today rail, not the data tables (modal stays the tables' detail
  surface, iteration 6 rule).
- **Customer mini dashboard:** /customer restyled with the same
  dashboard language — monogram header + greeting + slim section
  nav (My booking / Messages / Timeline), summary KPI cards
  (reference, next inspection, service, status), Job Loop progress
  tracker (Booked → Van on the way → Job done → Review asked),
  Messages transcript scrolls inside its own card only (the one
  deliberate internal-scroll exception), "What happens next" on
  the Timeline tab only, fits one screen height at all widths ×
  heights. Customer record line kept (visits > 1 only).
- **Pre-filled sign-ins:** /admin OwnerSignIn pre-filled from the
  existing `OWNER_EMAIL`/`OWNER_PASSWORD` constants; /customer
  pre-filled with Hannah Whitfield / 07700 900123 (primary demo
  customer from `SIGNIN.md`). Hint text on both forms. Homepage
  one-click demo card unchanged. No new credentials invented.
- **Files changed (7):** `app/admin/page.tsx`,
  `app/customer/page.tsx`, `components/WeeklyChart.tsx`,
  `app/globals.css`, `lib/tremor-classes.ts`,
  `components/ui/button.tsx` (comment only),
  `components/ui/input.tsx` (comment only).
- **Probe notes (iteration 10):** first run 560/567 — the 7 fixes
  were KPI pair wrapping at 1365 (pair `hidden sm:inline` +
  `text-[11px]`), summary-table name wrapping, chart min-height
  100→72, WeeklyChart day-label min-content chain at 390
  (`min-w-0` + short "Tue 9" labels), and My booking 120px over at
  390×640 ("What happens next" moved to Timeline only). Probe
  tooling: playwright-core 1.65.2, cached Chromium build 1234,
  explicit `executablePath` + `--no-sandbox`; sessionStorage
  `nosyra-receptionist-admin-auth` = `"1"` via `addInitScript`;
  chat sends scoped to the panel containing "Close chat" (the
  live-example inline input is first in the DOM); wait for
  `.typing-dot` to clear before each send; match `textContent`
  (not `innerText`) for enquiries-loaded; match "UP NEXT" /
  "CUSTOMER RECORD" case-insensitively (CSS uppercase). Always kill
  prior probe servers before starting a new one (`pkill -f
  "next-serve[r]"` — a plain `pkill -f "next-server"` kills your own
  shell); a stale server on port 3100 serving a rebuilt-underneath
  `.next` directory was the cause of the first run's broad failures.
- **Outstanding (10 Dec):** the keyboard-focus outline and
  text-selection colour inside /admin still use amber
  (`main[data-brand="crown"] :focus-visible` / `::selection` in
  `app/globals.css` → `--color-crown-amber`). One-line fix: point
  both at brick. A live browser smoke check against the production
  URL was not possible (sandbox Chromium cannot reach vercel.app;
  served-HTML/JS checks + identical local build only — same caveat
  as iteration 9).
