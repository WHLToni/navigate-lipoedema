import { useState } from "react";
import { Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { dateKey, PHASE_COLORS } from "@/lib/cycle";

const fmt = (value) => {
  if (!value) return "—";
  const d = new Date(value + "T00:00:00");
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
};

export default function CycleHistory({ periods, overrides, onEditPeriod, onDeletePeriod, onDeleteOverride }) {
  const [open, setOpen] = useState(false);

  const total = periods.length + overrides.length;
  if (total === 0) return null;

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"
      >
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        Cycle history ({total})
      </button>

      {open && (
        <div className="mt-3 space-y-2">
          {periods.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3"
            >
              <div>
                <p className="text-xs font-semibold">Period · {fmt(p.period_start)}</p>
                <p className="text-[10px] text-muted-foreground">
                  {p.period_end ? `Ended ${fmt(p.period_end)}` : "No end date recorded"}
                  {p.notes ? ` · ${p.notes}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onEditPeriod(p)}
                  className="p-2 text-muted-foreground hover:text-foreground"
                  aria-label="Edit period"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeletePeriod(p)}
                  className="p-2 text-muted-foreground hover:text-dynamic-red"
                  aria-label="Delete period"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {overrides.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3"
            >
              <div>
                <p className="text-xs font-semibold">Manual entry · {fmt(dateKey(o.entry_date))}</p>
                <p className="text-[10px] text-muted-foreground">
                  {o.cycle_day ? `Day ${o.cycle_day}` : "Day not set"}
                  {o.phase ? " · " : ""}
                  {o.phase && (
                    <span style={{ color: PHASE_COLORS[o.phase] }}>{o.phase}</span>
                  )}
                </p>
              </div>
              <button
                onClick={() => onDeleteOverride(o)}
                className="p-2 text-muted-foreground hover:text-dynamic-red"
                aria-label="Delete manual entry"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}