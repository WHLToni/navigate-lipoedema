import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const HORMONES = ["Estrogen", "Progesterone", "DHEA", "Testosterone", "Combination", "Other"];
const UNITS = ["mg", "mcg", "g", "ml", "patch", "pump", "tablet", "drop"];
const ROUTES = ["Oral", "Transdermal", "Subcutaneous", "Intramuscular", "Vaginal", "Topical", "Other"];
const CHANGES = ["Started", "Dose change", "Stopped", "Ongoing"];

export default function DoseEventForm({ treatmentType, initial, onSave, onCancel }) {
  const [date, setDate] = useState(initial?.event_date || new Date().toISOString().split("T")[0]);
  const [name, setName] = useState(initial?.medication_name || "");
  const [hormone, setHormone] = useState(initial?.hormone || "");
  const [dose, setDose] = useState(initial?.dose != null ? String(initial.dose) : "");
  const [unit, setUnit] = useState(initial?.unit || (treatmentType === "HRT" ? "patch" : "mg"));
  const [route, setRoute] = useState(initial?.route || "");
  const [changeType, setChangeType] = useState(initial?.change_type || "Started");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !date) return;
    setSaving(true);
    await onSave({
      event_date: date,
      treatment_type: treatmentType,
      medication_name: name.trim(),
      hormone: treatmentType === "HRT" ? hormone || null : null,
      dose: dose ? Number(dose) : null,
      unit: unit || null,
      route: route || null,
      change_type: changeType,
      notes: notes || null,
    });
    setSaving(false);
  };

  const selectClass =
    "w-full h-9 rounded-md border border-input bg-transparent px-2 text-sm focus:outline-none";

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div>
        <label className="text-xs font-medium text-muted-foreground">Date</label>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1" />
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground">
          {treatmentType === "HRT" ? "Hormone / product" : "Medication"}
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={treatmentType === "HRT" ? "e.g. Estradiol gel" : "e.g. Fexofenadine"}
          className="mt-1"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {treatmentType === "HRT" && (
          <div className="col-span-2">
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

        <div>
          <label className="text-xs font-medium text-muted-foreground">Dose</label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={dose}
            onChange={(e) => setDose(e.target.value)}
            placeholder="e.g. 1"
            className="mt-1"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Unit</label>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} className={`${selectClass} mt-1`}>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">Route</label>
          <select value={route} onChange={(e) => setRoute(e.target.value)} className={`${selectClass} mt-1`}>
            <option value="">Not specified</option>
            {ROUTES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Change</label>
          <select
            value={changeType}
            onChange={(e) => setChangeType(e.target.value)}
            className={`${selectClass} mt-1`}
          >
            {CHANGES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything worth remembering"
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
          {saving ? "Saving…" : "Save Dose Event"}
        </Button>
      </div>
    </div>
  );
}