import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import useCycleData from "@/hooks/useCycleData";
import { averageSeverity } from "@/lib/symptoms";
import { CYCLE_PHASES, PHASE_COLORS } from "@/lib/cycle";

export default function PhaseComparison() {
  const { forDate, loading: cycleLoading } = useCycleData();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.SymptomLog.list("-log_date", 400).then((all) => {
      setLogs(all);
      setLoading(false);
    });
  }, []);

  const buckets = CYCLE_PHASES.map((phase) => {
    const matching = logs
      .map((l) => ({ log: l, cycle: forDate(l.log_date) }))
      .filter(({ cycle }) => cycle?.phase === phase)
      .map(({ log }) => ({
        severity: averageSeverity(log.symptoms || []),
        fatigue: log.fatigue ?? null,
      }))
      .filter((x) => x.severity !== null || x.fatigue !== null);

    const severities = matching.map((m) => m.severity).filter((v) => v !== null);
    const fatigues = matching.map((m) => m.fatigue).filter((v) => v !== null);

    return {
      phase,
      days: matching.length,
      severity: severities.length
        ? severities.reduce((a, b) => a + b, 0) / severities.length
        : null,
      fatigue: fatigues.length ? fatigues.reduce((a, b) => a + b, 0) / fatigues.length : null,
    };
  });

  const withData = buckets.filter((b) => b.days > 0);
  const maxSeverity = Math.max(...withData.map((b) => b.severity || 0), 10);

  if (loading || cycleLoading) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border flex justify-center">
        <div className="w-6 h-6 border-4 border-muted rounded-full animate-spin" style={{ borderTopColor: "#FB4002" }} />
      </div>
    );
  }

  if (withData.length < 2) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border text-center">
        <p className="text-sm text-muted-foreground">
          Log symptoms across at least two cycle phases to compare them here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl p-4 border border-border">
      <p className="text-[10px] text-muted-foreground mb-3">
        Average symptom severity by cycle phase
      </p>
      <div className="space-y-3">
        {buckets.map((b) => (
          <div key={b.phase}>
            <div className="flex justify-between items-baseline text-xs mb-1">
              <span className="font-medium flex items-center gap-1.5">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: PHASE_COLORS[b.phase] }}
                />
                {b.phase}
              </span>
              <span className="text-muted-foreground text-[10px]">
                {b.days === 0
                  ? "no data"
                  : `${b.severity !== null ? `${b.severity.toFixed(1)}/10` : "—"} · ${b.days} day${
                      b.days === 1 ? "" : "s"
                    }`}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: b.severity !== null ? `${(b.severity / maxSeverity) * 100}%` : "0%",
                  backgroundColor: PHASE_COLORS[b.phase],
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground mt-3 leading-relaxed">
        Descriptive only — these averages come from the days you logged, and small numbers of days
        can look dramatic. They don't show that your cycle caused any change.
      </p>
    </div>
  );
}