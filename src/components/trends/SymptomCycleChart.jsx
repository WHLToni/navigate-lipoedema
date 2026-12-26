import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from "recharts";
import { format, parseISO, subDays } from "date-fns";
import useCycleData from "@/hooks/useCycleData";
import { averageSeverity } from "@/lib/symptoms";
import { PHASE_COLORS, CYCLE_PHASES, dateKey } from "@/lib/cycle";
import { detectPossibleFlares } from "@/lib/flares";
import PossibleFlareList from "./PossibleFlareList";

const RANGES = [
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

export default function SymptomCycleChart() {
  const { forDate, loading: cycleLoading } = useCycleData();
  const [logs, setLogs] = useState([]);
  const [events, setEvents] = useState([]);
  const [triggerRecords, setTriggerRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    Promise.all([
      base44.entities.SymptomLog.list("-log_date", 400),
      base44.entities.DoseEvent.list("-event_date", 400),
      base44.entities.TreatmentPeriod.list("-start_date", 200),
      base44.entities.DailyCheckIn.list("-check_in_date", 400),
    ]).then(([symptomLogs, doseEvents, periods, checkIns]) => {
      setLogs(symptomLogs);
      setTriggerRecords(
        checkIns.filter((c) => (c.triggers?.length || 0) > 0 || c.trigger_other)
      );
      const markers = [];
      periods.forEach((p) => {
        if (p.start_date) markers.push({ date: dateKey(p.start_date), label: `Started ${p.name}` });
        if (p.end_date) markers.push({ date: dateKey(p.end_date), label: `Stopped ${p.name}` });
      });
      doseEvents.forEach((e) => {
        if (e.event_date && e.change_type && e.change_type !== "Ongoing") {
          markers.push({ date: dateKey(e.event_date), label: `${e.change_type} · ${e.medication_name}` });
        }
      });
      setEvents(markers);
      setLoading(false);
    });
  }, []);

  const cutoff = subDays(new Date(), days);
  const rows = logs
    .filter((l) => l.log_date && new Date(l.log_date + "T00:00:00") >= cutoff)
    .sort((a, b) => a.log_date.localeCompare(b.log_date))
    .map((l) => {
      const cycle = forDate(l.log_date);
      return {
        date: l.log_date,
        severity: averageSeverity(l.symptoms || []),
        fatigue: l.fatigue ?? null,
        cycleDay: cycle?.cycleDay ?? null,
        phase: cycle?.phase ?? null,
        topSymptoms: [...(l.symptoms || [])]
          .filter((s) => s && s.severity > 0)
          .sort((a, b) => b.severity - a.severity)
          .slice(0, 3)
          .map((s) => s.name),
      };
    })
    .filter((r) => r.severity !== null || r.fatigue !== null);

  const inRange = (date) =>
    date && new Date(date + "T00:00:00") >= cutoff && new Date(date + "T00:00:00") <= new Date();

  const markers = events.filter((m) => inRange(m.date));

  const { baseline, threshold, flares } = detectPossibleFlares(rows);

  const hasCycle = rows.some((r) => r.phase);

  if (loading || cycleLoading) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border flex justify-center">
        <div className="w-6 h-6 border-4 border-muted rounded-full animate-spin" style={{ borderTopColor: "#FB4002" }} />
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border text-center">
        <p className="text-sm text-muted-foreground">
          Log a daily symptom rating to start seeing patterns against your cycle.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl p-4 border border-border">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] text-muted-foreground">
          {rows.length} day{rows.length === 1 ? "" : "s"} logged
        </p>
        <div className="flex bg-muted rounded-lg p-0.5 gap-0.5">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setDays(r.days)}
              className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition-all ${
                days === r.days ? "bg-card shadow text-foreground" : "text-muted-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={210}>
        <LineChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10 }}
            tickFormatter={(d) => {
              try {
                return format(parseISO(d), "d MMM");
              } catch {
                return d;
              }
            }}
          />
          <YAxis domain={[0, 10]} tick={{ fontSize: 10 }} width={20} />
          <Tooltip
            contentStyle={{ fontSize: 11, borderRadius: 8 }}
            labelFormatter={(d) => {
              try {
                return format(parseISO(d), "EEE d MMM yyyy");
              } catch {
                return d;
              }
            }}
            formatter={(value, name) => [value ?? "—", name]}
          />
          {flares.map((f) => (
            <ReferenceArea
              key={f.id}
              x1={f.start}
              x2={f.end}
              y1={0}
              y2={10}
              fill="#FB4002"
              fillOpacity={0.1}
            />
          ))}
          {threshold !== null && (
            <ReferenceLine
              y={threshold}
              stroke="#0a0a0a"
              strokeDasharray="4 4"
              strokeOpacity={0.25}
            />
          )}
          {markers.map((m, i) => (
            <ReferenceLine
              key={`${m.date}-${i}`}
              x={m.date}
              stroke="#0a0a0a"
              strokeDasharray="2 3"
              strokeOpacity={0.35}
            />
          ))}
          <Line
            type="monotone"
            dataKey="severity"
            name="Avg symptom severity"
            stroke="#FB4002"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#FB4002", strokeWidth: 0 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="fatigue"
            name="Fatigue"
            stroke="#0202FB"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>

      {hasCycle && (
        <div className="mt-3">
          <p className="text-[10px] text-muted-foreground mb-1.5">Cycle phase</p>
          <div className="flex gap-0.5">
            {rows.map((r) => (
              <div
                key={r.date}
                className="h-2 flex-1 rounded-sm"
                style={{
                  backgroundColor: r.phase ? PHASE_COLORS[r.phase] : "hsl(var(--border))",
                  opacity: r.phase ? 0.85 : 1,
                }}
                title={r.phase ? `${r.date} · Day ${r.cycleDay ?? "—"} · ${r.phase}` : `${r.date} · no cycle data`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {CYCLE_PHASES.map((p) => (
              <div key={p} className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PHASE_COLORS[p] }} />
                <span className="text-[10px] text-muted-foreground">{p}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <PossibleFlareList
        flares={flares}
        baseline={baseline}
        threshold={threshold}
        triggerRecords={triggerRecords}
        markers={markers}
      />

      {markers.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">
            Treatment changes in this period
          </p>
          <div className="space-y-1">
            {markers.slice(0, 8).map((m, i) => (
              <p key={`${m.date}-${i}`} className="text-[10px] text-muted-foreground">
                {(() => {
                  try {
                    return format(parseISO(m.date), "d MMM");
                  } catch {
                    return m.date;
                  }
                })()}{" "}
                · {m.label}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}