import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SelectField from "./SelectField";

const HORMONES = ["Estrogen", "Progesterone", "DHEA", "Testosterone", "Combination", "Other"];
const UNITS = ["mg", "mcg", "g", "ml", "patch", "pump", "tablet", "drop"];
const ROUTES = ["Oral", "Transdermal", "Subcutaneous", "Intramuscular", "Vaginal", "Topical", "Other"];

export default function TreatmentPeriodForm({ treatmentType, initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name || "");
  const [hormone, setHormone] = useState(initial?.hormone || "");
  const [dose, setDose] = useState(initial?.dose != null ? String(initial.dose) : "");
  const [unit, setUnit] = useState(initial?.unit || (treatmentType === "HRT" ? "patch" : "mg"));
  const [route, setRoute] = useState(initial?.route || "");
  const [start, setStart] = useState(
    initial?.start_date || new Date().toISOString().split("T")[0]
  );
  const [end, setEnd] = useState(initial?.end_date || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !start) return;
    setSaving(true);
    try {
      await onSave({
        treatment_type: treatmentType,
        name: name.trim(),
        hormone: treatmentType === "HRT" ? hormone || null : null,
        dose: dose ? Number(dose) : null,
        unit: unit || null,
        route: route || null,
        start_date: start,
        end_date: end || null,
        notes: notes || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <p className="text-[11px] text-muted-foreground">
        Add each treatment once with its product, dose and route. After this, log only the changes.
      </p>

      <div>
        <label className="text-xs font-medium text-muted-foreground">
          {treatmentType === "HRT" ? "Treatment / product" : "Medication"}
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={treatmentType === "HRT" ? "e.g. Estradiol patch" : "e.g. Cetirizine"}
          className="mt-1"
        />
      </div>

      {treatmentType === "HRT" && (
        <SelectField
          label="Hormone (optional)"
          value={hormone}
          onChange={setHormone}
          options={HORMONES}
        />
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Dose (optional)</label>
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
        <SelectField
          label="Route (optional)"
          value={route}
          onChange={setRoute}
          options={ROUTES}
          className="col-span-2"
        />
      </div>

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
          placeholder="How it went, anything to remember"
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
          {saving ? "Saving…" : "Save treatment"}
        </Button>
      </div>
    </div>
  );
}