// Weekly activity chart (Finexy Profit-and-Loss style, iteration 9):
// clean grouped bars — slate for conversations answered, brick red for
// bookings made — over the last 7 days, in the Crown brand colours.
// Pure divs, so the bars have rounded tops and the grid stays light.
// Day totals come from lib/weekly.ts and sum exactly to the KPI totals.
// The legend lives in the Overview card header, not here.
import type { WeeklyDay } from "../lib/weekly";

export default function WeeklyChart({ days, className = "h-36 sm:h-44" }: { days: WeeklyDay[]; className?: string }) {
  const max = Math.max(1, ...days.map((d) => Math.max(d.conversations, d.bookings)));
  // Gridline ticks: 0, half, max (deduped) — with only a few enquiries
  // a week the top of the scale is small, and that is the honest data.
  const ticks = [...new Set([0, Math.ceil(max / 2), max])].sort((a, b) => a - b);
  return (
    <div className={`flex min-h-0 w-full flex-1 flex-col ${className}`}>
      <div className="flex min-h-[72px] min-w-0 flex-1 gap-1.5">
        {/* Y-axis labels + gridlines */}
        <div className="relative w-4 shrink-0">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 -translate-y-1/2 text-[9px] font-semibold text-muted tabular-nums"
              style={{ bottom: `${(t / max) * 100}%` }}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          {/* Light horizontal gridlines */}
          {ticks.map((t) => (
            <div
              key={t}
              aria-hidden="true"
              className="absolute right-0 left-0 border-t border-line"
              style={{ bottom: `${(t / max) * 100}%` }}
            />
          ))}
          {/* Grouped bars, one group per day — the native `title` is the
              ShopWave hover tooltip: the day's two numbers on hover. */}
          <div className="absolute inset-0 flex items-end justify-around gap-1">
            {days.map((d) => (
              <div
                key={d.key}
                title={`${d.label}: ${d.conversations} conversation${d.conversations === 1 ? "" : "s"}, ${d.bookings} booking${d.bookings === 1 ? "" : "s"}`}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                <div className="flex h-full items-end gap-1">
                  <div className="flex h-full flex-col items-center justify-end">
                    {d.conversations > 0 && (
                      <span className="mb-0.5 text-[9px] font-bold text-crown-slate tabular-nums">{d.conversations}</span>
                    )}
                    <div
                      className="w-2.5 rounded-t bg-crown-slate sm:w-3.5"
                      style={{ height: `${(d.conversations / max) * 100}%`, minHeight: d.conversations > 0 ? 4 : 0 }}
                    />
                  </div>
                  <div className="flex h-full flex-col items-center justify-end">
                    {d.bookings > 0 && (
                      <span className="mb-0.5 text-[9px] font-bold text-brick tabular-nums">{d.bookings}</span>
                    )}
                    <div
                      className="w-2.5 rounded-t bg-brick sm:w-3.5"
                      style={{ height: `${(d.bookings / max) * 100}%`, minHeight: d.bookings > 0 ? 4 : 0 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Day labels — short "Tue 9" below sm so the seven labels fit a
          390px screen without forcing the chart (and the page) wider. */}
      <div className="mt-1.5 flex gap-1.5">
        <span className="w-4 shrink-0" aria-hidden="true" />
        <div className="flex min-w-0 flex-1 justify-around gap-1">
          {days.map((d) => (
            <span key={d.key} className="min-w-0 flex-1 text-center text-[9px] font-semibold whitespace-nowrap text-muted">
              <span className="sm:hidden">{d.label.split(" ").slice(0, 2).join(" ")}</span>
              <span className="hidden sm:inline">{d.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
