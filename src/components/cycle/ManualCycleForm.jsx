import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CYCLE_PHASES, PHASE_COLORS, phaseForCycleDay } from "@/lib/cycle";

export default function ManualCycleForm({ initial, onSave, onCancel }) {
  const [day, setDay] = useState(initial?.cycle_day ? String(initial.cycle_day) : "");
  const [phase, setPhase] = useState(initial?.phase || "");
  const [saving, setSaving] = useState(false);

  const suggested = phaseForCycleDay(Number(day));
  const activeStyle = { backgroundColor: "#FB4002", color: "#fff", borderColor: "#FB4002" };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        cycle_day: day ? Number(day) : null,
        phase: phase || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <p className="text-xs text-muted-foreground">
        Enter what you know for today. Anything you enter here replaces the estimate for this date.
      </p>
      <div>
        <label className="text-xs font-medium text-muted-foreground">Cycle day</label>
        <Input
          type="number"
          min="1"
          max="99"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          placeholder="e.g. 14"
          className="mt-1"
        />
        {suggested && !phase && (
          <p className="text-[10px] text-muted-foreground mt-1">Day {day} is usually {suggested}.</p>
        )}
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground">Phase</label>
        <div className="flex flex-wrap gap-2 mt-1.5">
          {CYCLE_PHASES.map((p) => (
            <button
              key={p}
              onClick={() => setPhase(phase === p ? "" : p)}
              className="px-3 py-2 rounded-full text-xs font-medium border-2 transition-all"
              style={
                phase === p
                  ? activeStyle
                  : { borderColor: "#e0e0e0", color: "#555", backgroundColor: "transparent" }
              }
            >
              <span
                className="inline-block w-2 h-2 rounded-full mr-1.5"
                style={{ backgroundColor: PHASE_COLORS[p] }}
              />
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 h-11">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={(!day && !phase) || saving}
          className="flex-1 h-11 text-white rounded-none"
          style={{ backgroundColor: "#FB4002" }}
        >
          {saving ? "Saving…" : "Save Entry"}
        </Button>
      </div>
    </div>
  );
}