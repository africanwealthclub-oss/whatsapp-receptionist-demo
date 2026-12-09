// Weekly activity chart (Tremor BarChart): conversations answered vs
// bookings made over the last 7 days, in the Crown brand colours
// (slate + amber). Day totals come from lib/weekly.ts and sum exactly to
// the KPI totals on the dashboard. The legend below is the project's own
// (the Tremor legend is off) so the swatches match the brand tokens.
import { BarChart } from "@tremor/react";
import type { WeeklyDay } from "../lib/weekly";

export default function WeeklyChart({ days, className = "h-36 sm:h-44" }: { days: WeeklyDay[]; className?: string }) {
  const data = days.map((d) => ({
    day: d.label,
    "Conversations answered": d.conversations,
    "Bookings made": d.bookings,
  }));
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <BarChart
        data={data}
        index="day"
        categories={["Conversations answered", "Bookings made"]}
        colors={["#22262B", "#E9A426"]}
        yAxisWidth={24}
        showLegend={false}
        showAnimation={false}
        className={className}
      />
      <div className="mt-2 flex shrink-0 flex-wrap items-center gap-4 text-xs font-semibold text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-crown-slate" /> Conversations answered
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-crown-amber" /> Bookings made
        </span>
      </div>
    </div>
  );
}
