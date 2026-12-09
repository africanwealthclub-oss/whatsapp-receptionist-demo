// Tailwind v4 only generates utilities it finds literally in scanned
// source. Tremor builds some colour classes at runtime from the `color` /
// `colors` props (getColorClassNames), so the exact classes below must
// appear literally somewhere Tailwind scans — this file is that place.
// They are NOT dead code: remove one and the matching Tremor bar, legend
// swatch or tooltip dot loses its colour. Keep in sync with the colours
// passed to Tremor components in app/admin/page.tsx and
// components/WeeklyChart.tsx.
export const TREMOR_DYNAMIC_CLASSES = [
  "bg-[#22262B]",
  "dark:bg-[#22262B]",
  "fill-[#22262B]",
  "dark:fill-[#22262B]",
  "bg-[#E9A426]",
  "dark:bg-[#E9A426]",
  "fill-[#E9A426]",
  "dark:fill-[#E9A426]",
  "bg-[#1E7A4C]",
  "dark:bg-[#1E7A4C]",
];
