// Tailwind v4 only generates utilities it finds literally in scanned
// source. Tremor builds some colour classes at runtime from the `color` /
// `colors` props (getColorClassNames), so the exact classes below must
// appear literally somewhere Tailwind scans — this file is that place.
// They are NOT dead code: remove one and the matching Tremor bar, legend
// swatch or tooltip dot loses its colour. Keep in sync with the colours
// passed to Tremor components in app/admin/page.tsx and
// components/WeeklyChart.tsx.
//
// Two-colour rule (iteration 10): slate #22262B and brick red #B3402A
// only — the old amber #E9A426 and green #1E7A4C entries were removed.
export const TREMOR_DYNAMIC_CLASSES = [
  "bg-[#22262B]",
  "dark:bg-[#22262B]",
  "fill-[#22262B]",
  "dark:fill-[#22262B]",
  "bg-[#B3402A]",
  "dark:bg-[#B3402A]",
  "fill-[#B3402A]",
  "dark:fill-[#B3402A]",
];
