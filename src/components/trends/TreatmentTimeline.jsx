import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { format, parseISO, subDays, addDays } from "date-fns";
import { averageSeverity } from "@/lib/symptoms";
import { dateKey } from "@/lib/cycle";

const WINDOW = 14;

function avgInRange(logs, from, to) {
  const values = logs
    .filter((l) => {
      const d = new Date(l.log_date + "T00:00:00");
      return d >= from && d <= to;
    })
    .map((l) => averageSeverity(l.symptoms || []))
    .filter((v) => v !== null);
  if (values.length === 0) return { avg: null, days: 0 };
  return { avg: values.reduce((a, b) => a + b, 0) / values.length, days: values.length };
}

export default function TreatmentTimeline() {
  const [logs, setLogs] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.entities.SymptomLog.list("-log_date", 400),
      base44.entities.DoseEvent.list("-event_date", 200),
      base44.entities.TreatmentPeriod.list("-start_date", 100),
    ]).then(([symptomLogs, events, periods]) => {
      setLogs(symptomLogs);
      const list = [];
      periods.forEach((p) => {
        if (p.start_date) {
          list.push({
            id: `${p.id}-start`,
            date: dateKey(p.start_date),
            label: p.name,
            change: "Started",
            hormone: p.hormone,
          });
        }
        if (p.end_date) {
          list.push({
            id: `${p.id}-end`,
            date: dateKey(p.end_date),
            label: p.name,
            change: "Stopped",
            hormone: p.hormone,
          });
        }
      });
      events
        .filter((e) => e.change_type && e.change_type !== "Ongoing")
        .forEach((e) => {
          list.push({
            id: e.id,
            date: dateKey(e.event_date),
            label: e.medication_name,
            change: e.change_type,
            hormone: e.hormone,
            dose: e.dose != null ? `${e.dose} ${e.unit || ""}`.trim() : null,
          });
        });
      list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      setEntries(list);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border flex justify-center">
        <div className="w-6 h-6 border-4 border-muted rounded-full animate-spin" style={{ borderTopColor: "#FB4002" }} />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border text-center">
        <p className="text-sm text-muted-foreground">
          Record an HRT or antihistamine treatment to see your symptoms either side of each change.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-card rounded-2xl p-4 border border-border">
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Each card compares your logged symptom severity in the {WINDOW} days before and after a
          treatment change. This is a description of your own records, not evidence that the
          treatment caused the difference.
        </p>
      </div>

      {entries.slice(0, 10).map((entry) => {
        const changeDate = new Date(entry.date + "T00:00:00");
        const before = avgInRange(logs, subDays(changeDate, WINDOW), subDays(changeDate, 1));
        const after = avgInRange(logs, changeDate, addDays(changeDate, WINDOW));
        const delta =
          before.avg !== null && after.avg !== null ? after.avg - before.avg : null;

        return (
          <div key={entry.id} className="bg-card rounded-2xl p-4 border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold">{entry.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {(() => {
                    try {
                      return format(parseISO(entry.date), "d MMM yyyy");
                    } catch {
                      return entry.date;
                    }
                  })()}
                  {" · "}
                  {entry.change}
                  {entry.hormone ? ` · ${entry.hormone}` : ""}
                  {entry.dose ? ` · ${entry.dose}` : ""}
                </p>
              </div>
              {delta !== null && (
                <span
                  className="text-[10px] font-semibold px-2 py-1 rounded-full"
                  style={{
                    color: delta < -0.2 ? "#003300" : delta > 0.2 ? "#FB4002" : "#666",
                    backgroundColor:
                      delta < -0.2 ? "#CCFFCC" : delta > 0.2 ? "#FFE5E6" : "hsl(var(--muted))",
                  }}
                >
                  {delta > 0 ? "+" : ""}
                  {delta.toFixed(1)} pts
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="rounded-lg bg-muted/60 p-2.5">
                <p className="text-[9px] uppercase tracking-widest text-muted-foreground">
                  Before
                </p>
                <p className="text-sm font-bold">
                  {before.avg !== null ? before.avg.toFixed(1) : "—"}
                </p>
                <p className="text-[9px] text-muted-foreground">
                  {before.days} day{before.days === 1 ? "" : "s"} logged
                </p>
              </div>
              <div className="rounded-lg bg-muted/60 p-2.5">
                <p className="text-[9px] uppercase tracking-widest text-muted-foreground">After</p>
                <p className="text-sm font-bold">
                  {after.avg !== null ? after.avg.toFixed(1) : "—"}
                </p>
                <p className="text-[9px] text-muted-foreground">
                  {after.days} day{after.days === 1 ? "" : "s"} logged
                </p>
              </div>
            </div>

            {(before.days < 3 || after.days < 3) && (
              <p className="text-[10px] text-muted-foreground mt-2">
                Not enough logged days either side for a useful comparison yet.
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}