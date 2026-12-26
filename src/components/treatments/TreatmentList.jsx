import { Trash2 } from "lucide-react";

export default function TreatmentList({ treatments, onRemove }) {
  if (treatments.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border p-5 text-center">
        <p className="text-sm text-muted-foreground">
          No treatments added yet. Add the things you already do so you can log them.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {treatments.map((treatment) => (
        <div
          key={treatment.id}
          className="flex items-center gap-3 bg-card rounded-2xl border border-border p-3.5"
        >
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-pakistani-green truncate">
              {treatment.name}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {[treatment.category, treatment.frequency].filter(Boolean).join(" · ") ||
                "No schedule set"}
            </p>
          </div>
          <button
            onClick={() => onRemove(treatment)}
            className="p-2 rounded-full hover:bg-muted"
            aria-label={`Remove ${treatment.name}`}
          >
            <Trash2 className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      ))}
    </div>
  );
}