import { Slider } from "@/components/ui/slider";
import { X } from "lucide-react";

export default function SymptomRatingRow({ item, onChange, onRemove }) {
  return (
    <div className="rounded-xl border border-border p-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium">{item.name}</p>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold" style={{ color: "#FB4002" }}>
            {item.severity}
          </span>
          <button
            onClick={onRemove}
            className="text-muted-foreground hover:text-dynamic-red"
            aria-label={`Remove ${item.name}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <Slider
        value={[item.severity]}
        onValueChange={([v]) => onChange(v)}
        min={1}
        max={10}
        step={1}
      />
      <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
        <span>Mild</span>
        <span>Severe</span>
      </div>
    </div>
  );
}