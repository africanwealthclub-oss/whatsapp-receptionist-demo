// Simple SVG grouped bar chart: conversations answered vs bookings made
// over the last 7 days. No chart library — plain SVG so the build stays
// dependency-free. Day totals come from lib/weekly.ts and sum exactly to
// the KPI totals on the dashboard.

import type { WeeklyDay } from "../lib/weekly";

const W = 640;
const H = 220;
const PAD_L = 28;
const PAD_B = 26;
const PAD_T = 18;

export default function WeeklyChart({ days }: { days: WeeklyDay[] }) {
  const max = Math.max(1, ...days.flatMap((d) => [d.conversations, d.bookings]));
  const plotW = W - PAD_L - 12;
  const plotH = H - PAD_T - PAD_B;
  const slot = plotW / days.length;
  const barW = Math.min(22, (slot - 14) / 2);
  const y = (v: number) => PAD_T + plotH - (v / max) * plotH;

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="Bar chart of conversations answered and bookings made over the last 7 days"
      >
        {/* gridlines */}
        {Array.from({ length: max + 1 }, (_, v) => (
          <g key={v}>
            <line x1={PAD_L} x2={W - 12} y1={y(v)} y2={y(v)} stroke="#E2E8F0" strokeWidth="1" />
            <text x={PAD_L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#5B6B78">
              {v}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          const cx = PAD_L + slot * i + slot / 2;
          return (
            <g key={d.key}>
              <rect
                x={cx - barW - 2}
                y={y(d.conversations)}
                width={barW}
                height={PAD_T + plotH - y(d.conversations)}
                rx="3"
                fill="#16324F"
              />
              <rect
                x={cx + 2}
                y={y(d.bookings)}
                width={barW}
                height={PAD_T + plotH - y(d.bookings)}
                rx="3"
                fill="#29B6E8"
              />
              {d.conversations > 0 && (
                <text x={cx - barW / 2 - 2} y={y(d.conversations) - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#16324F">
                  {d.conversations}
                </text>
              )}
              {d.bookings > 0 && (
                <text x={cx + barW / 2 + 2} y={y(d.bookings) - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#16324F">
                  {d.bookings}
                </text>
              )}
              <text x={cx} y={H - 8} textAnchor="middle" fontSize="11" fill="#5B6B78">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-navy" /> Conversations answered
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-cyan" /> Bookings made
        </span>
      </div>
    </div>
  );
}
