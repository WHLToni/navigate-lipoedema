import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { format, parseISO } from "date-fns";
import { EXPERIENCE_STYLES } from "@/lib/treatments";

export default function TreatmentSessionTimeline() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.TreatmentSession.list("-session_date", 40).then((rows) => {
      setSessions(rows);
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

  if (sessions.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border text-center">
        <p className="text-sm text-muted-foreground">
          Log a treatment session to see it here alongside your symptom and measurement history.
        </p>
      </div>
    );
  }

  const counts = sessions.reduce((acc, s) => {
    acc[s.treatment_name] = (acc[s.treatment_name] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      <div className="bg-card rounded-2xl p-4 border border-border">
        <p className="text-[10px] text-muted-foreground">
          Sessions you recorded, most recent first. Shown as context only — timing does not show
          that a treatment helped or worsened anything.
        </p>
      </div>

      <div className="bg-card rounded-2xl p-4 border border-border">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
          Most logged
        </p>
        <div className="space-y-1.5">
          {Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => (
              <div key={name} className="flex items-center justify-between">
                <p className="text-xs font-medium truncate">{name}</p>
                <p className="text-[10px] text-muted-foreground flex-shrink-0">{count}×</p>
              </div>
            ))}
        </div>
      </div>

      <div className="space-y-2">
        {sessions.slice(0, 10).map((session) => {
          const style = EXPERIENCE_STYLES[session.experience];
          return (
            <div key={session.id} className="bg-card rounded-2xl border border-border p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-pakistani-green truncate">
                  {session.treatment_name}
                </p>
                {style && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0" style={style}>
                    {session.experience}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {(() => {
                  try {
                    return format(parseISO(session.session_date), "d MMM yyyy");
                  } catch {
                    return session.session_date;
                  }
                })()}
                {session.duration_minutes ? ` · ${session.duration_minutes} min` : ""}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}