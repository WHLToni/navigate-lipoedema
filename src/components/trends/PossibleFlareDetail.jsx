import { format, parseISO } from "date-fns";
import { collectFlareContext } from "@/lib/flares";

const dayLabel = (date) => {
  try {
    return format(parseISO(date), "d MMM");
  } catch {
    return date;
  }
};

export default function PossibleFlareDetail({ flare, baseline, triggerRecords, markers }) {
  const context = collectFlareContext(flare, triggerRecords, markers);

  return (
    <div className="px-2.5 pb-2.5 pt-2 border-t border-border space-y-2">
      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          Your logged scores
        </p>
        <div className="space-y-0.5">
          {flare.days.map((d) => (
            <p key={d.date} className="text-[10px] text-foreground">
              <span className="text-muted-foreground">{dayLabel(d.date)}</span> ·{" "}
              {d.severity.toFixed(1)}
              <span className="text-muted-foreground"> (baseline {baseline.toFixed(1)})</span>
              {d.topSymptoms?.length > 0 && (
                <span className="text-muted-foreground"> · {d.topSymptoms.join(", ")}</span>
              )}
            </p>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          Triggers logged nearby
        </p>
        {context.triggers.length === 0 ? (
          <p className="text-[10px] text-muted-foreground">
            No triggers recorded {dayLabel(context.from)} – {dayLabel(context.to)}. That does not
            mean none happened.
          </p>
        ) : (
          <div className="space-y-0.5">
            {context.triggers.map((t, i) => (
              <p key={`${t.date}-${i}`} className="text-[10px] text-foreground">
                <span className="text-muted-foreground">{dayLabel(t.date)}</span> · {t.label}
              </p>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          Treatment changes nearby
        </p>
        {context.changes.length === 0 ? (
          <p className="text-[10px] text-muted-foreground">
            No treatment starts, stops or dose changes recorded {dayLabel(context.from)} –{" "}
            {dayLabel(context.to)}.
          </p>
        ) : (
          <div className="space-y-0.5">
            {context.changes.map((c, i) => (
              <p key={`${c.date}-${i}`} className="text-[10px] text-foreground">
                <span className="text-muted-foreground">{dayLabel(c.date)}</span> · {c.label}
              </p>
            ))}
          </div>
        )}
      </div>

      <p className="text-[10px] italic text-muted-foreground">
        “Possible flare” is inferred from your own logged scores. Records from the same days are
        shown as timing context only — they do not show cause.
      </p>
    </div>
  );
}