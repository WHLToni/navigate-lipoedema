import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SelectField from "./SelectField";

const UNITS = ["mg", "mcg", "g", "ml", "patch", "pump", "tablet", "drop"];
const CHANGES = ["Dose change", "Started", "Stopped", "Ongoing"];

export default function DoseEventForm({ treatmentType, initial, periods = [], onSave, onCancel }) {
  const [name, setName] = useState(initial?.medication_name || periods[0]?.name || "");
  const [date, setDate] = useState(initial?.event_date || new Date().toISOString().split("T")[0]);
  const [changeType, setChangeType] = useState(initial?.change_type || "Dose change");
  const [dose, setDose] = useState(initial?.dose != null ? String(initial.dose) : "");
  const [unit, setUnit] = useState(initial?.unit || periods[0]?.unit || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [saving, setSaving] = useState(false);

  const selected = periods.find((p) => p.name === name);
  const hasPeriods = periods.length > 0;

  const pickTreatment = (value) => {
    setName(value);
    const period = periods.find((p) => p.name === value);
    if (period?.unit) setUnit(period.unit);
    if (period?.dose != null) setDose(String(period.dose));
  };

  const handleSave = async () => {
    if (!name.trim() || !date) return;
    setSaving(true);
    try {
      await onSave({
        event_date: date,
        treatment_type: treatmentType,
        medication_name: name.trim(),
        hormone: treatmentType === "HRT" ? selected?.hormone || null : null,
        dose: dose ? Number(dose) : null,
        unit: unit || selected?.unit || null,
        route: selected?.route || null,
        change_type: changeType,
        notes: notes || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <p className="text-[11px] text-muted-foreground">
        Log a change to a treatment you already added. Product, hormone and route carry over.
      </p>

      {hasPeriods ? (
        <SelectField
          label="Treatment"
          value={name}
          onChange={pickTreatment}
          options={periods.map((p) => p.name)}
          placeholder="Select a treatment"
          allowEmpty={false}
        />
      ) : (
        <div>
          <label className="text-xs font-medium text-muted-foreground">Treatment / product</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={treatmentType === "HRT" ? "e.g. Estradiol patch" : "e.g. Fexofenadine"}
            className="mt-1"
          />
        </div>
      )}

      {selected && (
        <p className="text-[10px] text-muted-foreground bg-muted/60 rounded-lg px-3 py-2">
          {[
            selected.hormone,
            selected.dose != null ? `currently ${selected.dose} ${selected.unit || ""}` : null,
            selected.route,
          ]
            .filter(Boolean)
            .join(" · ") || "No dose details recorded for this treatment"}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Date</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1" />
        </div>
        <SelectField
          label="Change"
          value={changeType}
          onChange={setChangeType}
          options={CHANGES}
          allowEmpty={false}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">
            {changeType === "Stopped" ? "Last dose (optional)" : "New dose (optional)"}
          </label>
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
        <SelectField label="Unit" value={unit} onChange={setUnit} options={UNITS} allowEmpty={false} />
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
          {saving ? "Saving…" : "Save change"}
        </Button>
      </div>
    </div>
  );
}