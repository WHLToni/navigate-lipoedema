import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Activity } from "lucide-react";
import PossibleFlareDetail from "./PossibleFlareDetail";
import { MIN_LOGGED_DAYS } from "@/lib/flares";

const dayLabel = (date) => {
  try {
    return format(parseISO(date), "d MMM");
  } catch {
    return date;
  }
};

export default function PossibleFlareList({
  flares,
  baseline,
  threshold,
  triggerRecords,
  markers,
}) {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="mt-3 pt-3 border-t border-border">
      <div className="flex items-center gap-1.5 mb-1">
        <Activity className="w-3 h-3" style={{ color: "#FB4002" }} />
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
          Possible flares
        </p>
      </div>
      <p className="text-[10px] text-muted-foreground mb-2">
        {baseline === null
          ? `Log at least ${MIN_LOGGED_DAYS} rated days and a personal baseline can be worked out.`
          : `Inferred from your logged scores, not something you entered. Baseline ${baseline.toFixed(
              1
            )}; flagged when scores stay at ${threshold.toFixed(1)} or higher.`}
      </p>

      {baseline !== null && flares.length === 0 && (
        <p className="text-[10px] text-muted-foreground">
          No sustained rise above your baseline in this period.
        </p>
      )}

      <div className="space-y-1.5">
        {flares.map((flare) => {
          const open = openId === flare.id;
          return (
            <div key={flare.id} className="rounded-xl border border-border overflow-hidden">
              <button
                onClick={() => setOpenId(open ? null : flare.id)}
                className="w-full flex items-center justify-between gap-2 p-2.5 text-left hover:bg-muted transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-foreground">
                    {flare.start === flare.end
                      ? dayLabel(flare.start)
                      : `${dayLabel(flare.start)} – ${dayLabel(flare.end)}`}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {flare.days.length} elevated day{flare.days.length === 1 ? "" : "s"} · peak{" "}
                    {flare.peak.severity.toFixed(1)}
                  </p>
                </div>
                <span
                  className="text-[10px] font-medium flex-shrink-0"
                  style={{ color: "#FB4002" }}
                >
                  {open ? "Hide" : "Details"}
                </span>
              </button>
              {open && (
                <PossibleFlareDetail
                  flare={flare}
                  baseline={baseline}
                  triggerRecords={triggerRecords}
                  markers={markers}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}