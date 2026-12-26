import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { format, parseISO } from "date-fns";
import { EXPERIENCE_STYLES } from "@/lib/treatments";

export default function WeeklyCheckInTrend() {
  const [checkIns, setCheckIns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.WeeklyCheckIn.list("-week_start", 52).then((rows) => {
      setCheckIns(
        rows
          .filter((r) => r.week_start)
          .slice()
          .sort((a, b) => a.week_start.localeCompare(b.week_start))
      );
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

  if (checkIns.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border text-center">
        <p className="text-sm text-muted-foreground">
          Complete a weekly check-in on Home to build a week-by-week picture.
        </p>
      </div>
    );
  }

  const chartData = checkIns.map((c) => ({
    week: c.week_start,
    burden: c.symptom_burden ?? null,
    impact: c.daily_impact ?? null,
  }));

  return (
    <div className="space-y-3">
      <div className="bg-card rounded-2xl p-4 border border-border">
        <p className="text-[10px] text-muted-foreground mb-3">
          Your own weekly ratings. These describe what you recorded, not what caused it.
        </p>
        {chartData.length < 2 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            Two check-ins are needed before a line can be drawn.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 10 }}
                tickFormatter={(d) => {
                  try {
                    return format(parseISO(d), "d MMM");
                  } catch {
                    return d;
                  }
                }}
              />
              <YAxis domain={[1, 10]} tick={{ fontSize: 10 }} width={20} />
              <Tooltip
                labelFormatter={(d) => {
                  try {
                    return "Week of " + format(parseISO(d), "d MMM yyyy");
                  } catch {
                    return d;
                  }
                }}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Line
                type="monotone"
                dataKey="burden"
                name="Symptom burden"
                stroke="#FB4002"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="impact"
                name="Daily impact"
                stroke="#0202FB"
                strokeWidth={2}
                dot={{ r: 3 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-card rounded-2xl p-4 border border-border">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
          Tissue change by week
        </p>
        <div className="space-y-2">
          {checkIns
            .slice()
            .reverse()
            .slice(0, 8)
            .map((c) => {
              const style = EXPERIENCE_STYLES[c.tissue_change];
              return (
                <div key={c.id} className="flex items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground">
                    {(() => {
                      try {
                        return format(parseISO(c.week_start), "d MMM yyyy");
                      } catch {
                        return c.week_start;
                      }
                    })()}
                  </p>
                  {style ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={style}>
                      {c.tissue_change}
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">Not recorded</span>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}