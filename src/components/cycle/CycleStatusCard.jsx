import { PHASE_COLORS } from "@/lib/cycle";
import { Pencil } from "lucide-react";

export default function CycleStatusCard({ cycle, onEdit }) {
  return (
    <div className="bg-card rounded-2xl p-5 border border-border">
      <div className="flex items-start justify-between">
        <div>
          <h3
            className="text-base text-pakistani-green"
            style={{ fontFamily: "var(--font-heading)", fontWeight: 800 }}
          >
            Today's Cycle
          </h3>
          {cycle ? (
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-bold leading-none" style={{ color: "#0a0a0a" }}>
                Day {cycle.cycleDay ?? "—"}
              </span>
              {cycle.phase && (
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full text-white"
                  style={{ backgroundColor: PHASE_COLORS[cycle.phase] || "#888" }}
                >
                  {cycle.phase}
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mt-2">
              No cycle data for today. Log a period start date to estimate your cycle day, or set
              today's day and phase yourself.
            </p>
          )}
        </div>
        <button
          onClick={onEdit}
          className="p-2 rounded-full hover:bg-muted text-muted-foreground"
          aria-label="Edit cycle day and phase"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </div>

      {cycle && (
        <p className="text-[10px] text-muted-foreground mt-3">
          {cycle.source === "manual"
            ? "Entered by you for today."
            : "Estimated from your last period start date."}
        </p>
      )}
    </div>
  );
}