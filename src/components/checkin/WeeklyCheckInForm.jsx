import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { EXPERIENCE_OPTIONS, weekStartKey } from "@/lib/treatments";

export default function WeeklyCheckInForm({ initial, onSave, onCancel }) {
  const [burden, setBurden] = useState(initial?.symptom_burden ?? 5);
  const [impact, setImpact] = useState(initial?.daily_impact ?? 5);
  const [tissueChange, setTissueChange] = useState(initial?.tissue_change || "");
  const [treatmentNotes, setTreatmentNotes] = useState(initial?.treatment_notes || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        week_start: initial?.week_start || weekStartKey(),
        symptom_burden: burden,
        daily_impact: impact,
        tissue_change: tissueChange || null,
        treatment_notes: treatmentNotes || null,
        notes: notes || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-border p-4 space-y-4">
      <p className="text-sm font-semibold text-pakistani-green">Weekly check-in</p>

      <div>
        <div className="flex justify-between mb-1.5">
          <span className="text-sm font-medium">Symptom burden</span>
          <span className="text-sm font-medium" style={{ color: "#FB4002" }}>{burden}</span>
        </div>
        <Slider value={[burden]} onValueChange={([v]) => setBurden(v)} min={1} max={10} step={1} />
      </div>

      <div>
        <div className="flex justify-between mb-1.5">
          <span className="text-sm font-medium">Impact on daily life</span>
          <span className="text-sm font-medium" style={{ color: "#FB4002" }}>{impact}</span>
        </div>
        <Slider value={[impact]} onValueChange={([v]) => setImpact(v)} min={1} max={10} step={1} />
      </div>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2">Tissue change this week</p>
        <div className="flex flex-wrap gap-2">
          {EXPERIENCE_OPTIONS.map((option) => (
            <button
              key={option}
              onClick={() => setTissueChange(tissueChange === option ? "" : option)}
              className="px-3 py-2 rounded-full text-xs font-medium border-2 transition-all"
              style={
                tissueChange === option
                  ? { backgroundColor: "#FB4002", borderColor: "#FB4002", color: "#fff" }
                  : { borderColor: "#e0e0e0", color: "#555" }
              }
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground">
          Treatments used this week (optional)
        </label>
        <Input
          value={treatmentNotes}
          onChange={(e) => setTreatmentNotes(e.target.value)}
          placeholder="e.g. compression daily, one MLD session"
          className="mt-1"
        />
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything else worth remembering"
          className="mt-1"
        />
      </div>

      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 h-11">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 h-11 text-white rounded-none"
          style={{ backgroundColor: "#FB4002" }}
        >
          {saving ? "Saving…" : "Save check-in"}
        </Button>
      </div>
    </div>
  );
}