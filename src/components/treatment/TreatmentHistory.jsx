import { useState } from "react";
import { Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";

const fmt = (value) => {
  if (!value) return "—";
  return new Date(value + "T00:00:00").toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const CHANGE_COLORS = {
  Started: "bg-tea-green text-pakistani-green",
  "Dose change": "bg-shampoo text-pakistani-green",
  Stopped: "bg-misty-rose text-dynamic-red",
  Ongoing: "bg-muted text-muted-foreground",
};

function Row({ title, subtitle, badge, badgeClass, onEdit, onDelete }) {
  return (
    <div className="flex items-start justify-between bg-muted/50 rounded-xl px-4 py-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-xs font-semibold">{title}</p>
          {badge && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${badgeClass || "bg-card border border-border"}`}>
              {badge}
            </span>
          )}
        </div>
        {subtitle && <p className="text-[10px] text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {onEdit && (
          <button onClick={onEdit} className="p-2 text-muted-foreground hover:text-foreground" aria-label="Edit">
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
        <button onClick={onDelete} className="p-2 text-muted-foreground hover:text-dynamic-red" aria-label="Delete">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function TreatmentHistory({ periods, events, onEditPeriod, onDeletePeriod, onEditEvent, onDeleteEvent }) {
  const [openPeriods, setOpenPeriods] = useState(true);
  const [openEvents, setOpenEvents] = useState(true);

  if (periods.length === 0 && events.length === 0) return null;

  return (
    <div className="space-y-3">
      {periods.length > 0 && (
        <div>
          <button
            onClick={() => setOpenPeriods((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"
          >
            {openPeriods ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            Treatment periods ({periods.length})
          </button>
          {openPeriods && (
            <div className="mt-2 space-y-2">
              {periods.map((p) => (
                <Row
                  key={p.id}
                  title={p.name}
                  subtitle={[
                    `${fmt(p.start_date)} → ${p.end_date ? fmt(p.end_date) : "ongoing"}`,
                    p.hormone,
                    p.dose != null ? `${p.dose} ${p.unit || ""}`.trim() : null,
                    p.route,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  badge={p.end_date ? "Finished" : "Active"}
                  badgeClass={p.end_date ? "bg-muted text-muted-foreground" : "bg-tea-green text-pakistani-green"}
                  onEdit={() => onEditPeriod(p)}
                  onDelete={() => onDeletePeriod(p)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {events.length > 0 && (
        <div>
          <button
            onClick={() => setOpenEvents((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"
          >
            {openEvents ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            Dose events ({events.length})
          </button>
          {openEvents && (
            <div className="mt-2 space-y-2">
              {events.map((e) => (
                <Row
                  key={e.id}
                  title={e.medication_name}
                  subtitle={`${fmt(e.event_date)} · ${e.dose ?? "—"} ${e.unit || ""}${
                    e.route ? ` · ${e.route}` : ""
                  }${e.hormone ? ` · ${e.hormone}` : ""}`}
                  badge={e.change_type}
                  badgeClass={CHANGE_COLORS[e.change_type]}
                  onEdit={() => onEditEvent(e)}
                  onDelete={() => onDeleteEvent(e)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}