import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ClipboardCheck } from "lucide-react";
import WeeklyCheckInForm from "@/components/checkin/WeeklyCheckInForm";
import { weekStartKey, EXPERIENCE_STYLES } from "@/lib/treatments";

export default function WeeklyCheckInCard() {
  const [checkIn, setCheckIn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const weekStart = weekStartKey();

  const load = async () => {
    const results = await base44.entities.WeeklyCheckIn.filter({ week_start: weekStart });
    setCheckIn(results[0] || null);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (data) => {
    if (checkIn) await base44.entities.WeeklyCheckIn.update(checkIn.id, data);
    else await base44.entities.WeeklyCheckIn.create(data);
    setEditing(false);
    await load();
  };

  if (loading) return null;

  if (editing) {
    return (
      <WeeklyCheckInForm initial={checkIn} onSave={save} onCancel={() => setEditing(false)} />
    );
  }

  if (checkIn) {
    const style = EXPERIENCE_STYLES[checkIn.tissue_change];
    return (
      <div className="bg-card rounded-2xl border border-border p-4">
        <div className="flex items-center justify-between">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
            This week's check-in
          </p>
          <button
            onClick={() => setEditing(true)}
            className="text-[11px] font-medium"
            style={{ color: "#FB4002" }}
          >
            Edit
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-2">
          <div>
            <p className="text-[10px] text-muted-foreground">Burden</p>
            <p className="text-lg font-bold leading-none" style={{ fontFamily: "var(--font-heading)", color: "#FB4002" }}>
              {checkIn.symptom_burden ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Daily impact</p>
            <p className="text-lg font-bold leading-none" style={{ fontFamily: "var(--font-heading)", color: "#0202FB" }}>
              {checkIn.daily_impact ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Tissue</p>
            {style ? (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5" style={style}>
                {checkIn.tissue_change}
              </span>
            ) : (
              <p className="text-sm font-bold leading-none mt-0.5">—</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-tea-green flex items-center justify-center flex-shrink-0">
          <ClipboardCheck className="w-4 h-4 text-pakistani-green" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-pakistani-green">Weekly check-in</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Three quick questions on how this week went with your symptoms and treatments.
          </p>
          <Button
            variant="outline"
            onClick={() => setEditing(true)}
            className="mt-3 h-9 px-4 text-xs"
          >
            Start check-in
          </Button>
        </div>
      </div>
    </div>
  );
}