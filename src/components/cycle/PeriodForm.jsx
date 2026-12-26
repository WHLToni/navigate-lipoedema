import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function PeriodForm({ initial, onSave, onCancel }) {
  const [start, setStart] = useState(
    initial?.period_start || new Date().toISOString().split("T")[0]
  );
  const [end, setEnd] = useState(initial?.period_end || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!start) return;
    setSaving(true);
    try {
      await onSave({
        period_start: start,
        period_end: end || null,
        notes: notes || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Period start</label>
          <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Period end (optional)</label>
          <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="mt-1" />
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Flow, spotting, anything useful"
          className="mt-1"
        />
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 h-11">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={!start || saving}
          className="flex-1 h-11 text-white rounded-none"
          style={{ backgroundColor: "#FB4002" }}
        >
          {saving ? "Saving…" : "Save Period"}
        </Button>
      </div>
    </div>
  );
}