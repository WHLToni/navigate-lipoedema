import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";
import { SUGGESTED_TREATMENTS, TREATMENT_CATEGORIES } from "@/lib/treatments";

export default function TreatmentSetup({ treatments, onAdd, onClose }) {
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);

  const existing = treatments.map((t) => t.name.toLowerCase());

  const add = async (name, category) => {
    const trimmed = name.trim();
    if (!trimmed || existing.includes(trimmed.toLowerCase())) return;
    setSaving(true);
    await onAdd(trimmed, category);
    setSaving(false);
  };

  const addCustom = async () => {
    await add(custom, "Custom");
    setCustom("");
  };

  return (
    <div className="bg-card rounded-2xl border border-border p-4 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-pakistani-green">Add a treatment</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Choose anything you already use, or add your own.
          </p>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {TREATMENT_CATEGORIES.map((category) => {
        const options = SUGGESTED_TREATMENTS.filter(
          (t) => t.category === category && !existing.includes(t.name.toLowerCase())
        );
        if (options.length === 0) return null;
        return (
          <div key={category}>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
              {category}
            </p>
            <div className="flex flex-wrap gap-2">
              {options.map((option) => (
                <button
                  key={option.name}
                  disabled={saving}
                  onClick={() => add(option.name, option.category)}
                  className="px-3 py-2 rounded-full text-xs font-medium border-2 transition-all disabled:opacity-50"
                  style={{ borderColor: "#e0e0e0", color: "#555" }}
                >
                  <Plus className="w-3 h-3 inline mr-1" />
                  {option.name}
                </button>
              ))}
            </div>
          </div>
        );
      })}

      <div className="flex gap-2">
        <Input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Something else (e.g. kinesiology)"
          className="flex-1"
        />
        <Button
          variant="outline"
          onClick={addCustom}
          disabled={!custom.trim() || saving}
          className="h-9 px-4 text-xs"
        >
          Add
        </Button>
      </div>
    </div>
  );
}