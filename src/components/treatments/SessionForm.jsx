import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SelectField from "@/components/treatment/SelectField";
import { EXPERIENCE_OPTIONS, todayKey } from "@/lib/treatments";

export default function SessionForm({ names = [], initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.treatment_name || "");
  const [date, setDate] = useState(initial?.session_date || todayKey());
  const [duration, setDuration] = useState(
    initial?.duration_minutes != null ? String(initial.duration_minutes) : ""
  );
  const [experience, setExperience] = useState(initial?.experience || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !date) return;
    setSaving(true);
    try {
      await onSave({
        treatment_name: name.trim(),
        session_date: date,
        duration_minutes: duration ? Number(duration) : null,
        experience: experience || null,
        notes: notes || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <p className="text-sm font-semibold text-pakistani-green">
        {initial ? "Edit session" : "Log a session"}
      </p>

      {names.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {names.map((option) => (
            <button
              key={option}
              onClick={() => setName(option)}
              className="px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-all"
              style={
                name === option
                  ? { backgroundColor: "#FB4002", borderColor: "#FB4002", color: "#fff" }
                  : { borderColor: "#e0e0e0", color: "#555" }
              }
            >
              {option}
            </button>
          ))}
        </div>
      )}

      <div>
        <label className="text-xs font-medium text-muted-foreground">Treatment</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Which treatment?"
          className="mt-1"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Date</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Minutes (optional)</label>
          <Input
            type="number"
            min="0"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g. 45"
            className="mt-1"
          />
        </div>
      </div>

      <SelectField
        label="How it felt (optional)"
        value={experience}
        onChange={setExperience}
        options={EXPERIENCE_OPTIONS}
        placeholder="Not recorded"
      />

      <div>
        <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything you noticed"
          className="mt-1"
        />
      </div>

      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 h-11">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={!name.trim() || !date || saving}
          className="flex-1 h-11 text-white rounded-none"
          style={{ backgroundColor: "#FB4002" }}
        >
          {saving ? "Saving…" : "Save session"}
        </Button>
      </div>
    </div>
  );
}