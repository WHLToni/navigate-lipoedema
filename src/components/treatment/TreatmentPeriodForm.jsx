import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const HORMONES = ["Estrogen", "Progesterone", "DHEA", "Testosterone", "Combination", "Other"];

export default function TreatmentPeriodForm({ treatmentType, initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name || "");
  const [hormone, setHormone] = useState(initial?.hormone || "");
  const [start, setStart] = useState(
    initial?.start_date || new Date().toISOString().split("T")[0]
  );
  const [end, setEnd] = useState(initial?.end_date || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !start) return;
    setSaving(true);
    await onSave({
      treatment_type: treatmentType,
      name: name.trim(),
      hormone: treatmentType === "HRT" ? hormone || null : null,
      start_date: start,
      end_date: end || null,
      notes: notes || null,
    });
    setSaving(false);
  };

  const selectClass =
    "w-full h-9 rounded-md border border-input bg-transparent px-2 text-sm focus:outline-none";

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div>
        <label className="text-xs font-medium text-muted-foreground">
          {treatmentType === "HRT" ? "Treatment name" : "Medication name"}
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={treatmentType === "HRT" ? "e.g. Oestrogen patch" : "e.g. Cetirizine"}
          className="mt-1"
        />
      </div>

      {treatmentType === "HRT" && (
        <div>
          <label className="text-xs font-medium text-muted-foreground">Hormone (optional)</label>
          <select
            value={hormone}
            onChange={(e) => setHormone(e.target.value)}
            className={`${selectClass} mt-1`}
          >
            <option value="">Not specified</option>
            {HORMONES.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Start date</label>
          <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">End date (optional)</label>
          <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="mt-1" />
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Product, dose, how it went"
          className="mt-1"
        />
      </div>

      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 h-11">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={!name.trim() || !start || saving}
          className="flex-1 h-11 text-white rounded-none"
          style={{ backgroundColor: "#FB4002" }}
        >
          {saving ? "Saving…" : "Save Treatment"}
        </Button>
      </div>
    </div>
  );
}