import { useState } from "react";
import { Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { averageSeverity } from "@/lib/symptoms";

const fmt = (value) => {
  if (!value) return "—";
  return new Date(value + "T00:00:00").toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function SymptomHistory({ logs, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);

  if (logs.length === 0) return null;

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"
      >
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        Symptom history ({logs.length})
      </button>

      {open && (
        <div className="mt-3 space-y-2">
          {logs.map((log) => {
            const avg = averageSeverity(log.symptoms || []);
            return (
              <div key={log.id} className="bg-muted/50 rounded-xl px-4 py-3">
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">{fmt(log.log_date)}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {log.symptoms?.length || 0} symptom{log.symptoms?.length === 1 ? "" : "s"}
                      {avg !== null ? ` · avg ${avg.toFixed(1)}/10` : ""}
                      {log.fatigue ? ` · fatigue ${log.fatigue}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => onEdit(log)}
                      className="p-2 text-muted-foreground hover:text-foreground"
                      aria-label="Edit log"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(log)}
                      className="p-2 text-muted-foreground hover:text-dynamic-red"
                      aria-label="Delete log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {(log.symptoms?.length > 0 || log.antihistamine_h1 || log.antihistamine_h2) && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(log.symptoms || []).map((s) => (
                      <span
                        key={s.name}
                        className="px-2 py-0.5 rounded-full text-[10px] bg-card border border-border"
                      >
                        {s.name} {s.severity}
                      </span>
                    ))}
                    {log.antihistamine_h1 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-shampoo text-pakistani-green">
                        H1
                      </span>
                    )}
                    {log.antihistamine_h2 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-tea-green text-pakistani-green">
                        H2
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}