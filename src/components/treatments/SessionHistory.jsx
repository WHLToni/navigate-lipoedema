import { format, parseISO } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import { EXPERIENCE_STYLES } from "@/lib/treatments";

const formatDate = (value) => {
  try {
    return format(parseISO(value), "d MMM yyyy");
  } catch {
    return value;
  }
};

export default function SessionHistory({ sessions, onEdit, onDelete }) {
  if (sessions.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border p-5 text-center">
        <p className="text-sm text-muted-foreground">
          No sessions logged yet. Every session you record builds your own picture over time.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sessions.map((session) => {
        const style = EXPERIENCE_STYLES[session.experience];
        return (
          <div
            key={session.id}
            className="bg-card rounded-2xl border border-border p-3.5 flex items-start gap-3"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-pakistani-green truncate">
                  {session.treatment_name}
                </p>
                {style && (
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={style}
                  >
                    {session.experience}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {formatDate(session.session_date)}
                {session.duration_minutes ? ` · ${session.duration_minutes} min` : ""}
              </p>
              {session.notes && (
                <p className="text-[11px] text-muted-foreground mt-1">{session.notes}</p>
              )}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={() => onEdit(session)} className="p-1.5 rounded-full hover:bg-muted">
                <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button onClick={() => onDelete(session)} className="p-1.5 rounded-full hover:bg-muted">
                <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}