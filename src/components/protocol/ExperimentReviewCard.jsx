import { FlaskConical, ChevronRight } from "lucide-react";

export default function ExperimentReviewCard({ dueItems, onReview }) {
  if (!dueItems.length) return null;

  return (
    <div className="px-5 mb-5">
      <div
        className="rounded-2xl p-4 border-2"
        style={{ backgroundColor: "#FFE5E6", borderColor: "#FB4002" }}
      >
        <div className="flex items-center gap-2 mb-1">
          <FlaskConical className="w-4 h-4" style={{ color: "#FB4002" }} />
          <h2
            className="text-sm font-semibold"
            style={{ fontFamily: "var(--font-heading)", color: "#0a0a0a" }}
          >
            {dueItems.length === 1
              ? "1 experiment complete"
              : `${dueItems.length} experiments complete`}
          </h2>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          Look at what you logged, then decide what stays in your protocol.
        </p>
        <div className="space-y-2">
          {dueItems.map(({ item, review }) => (
            <button
              key={item.name}
              onClick={() => onReview(item)}
              className="w-full flex items-center gap-3 bg-white rounded-xl p-3 text-left border border-border hover:bg-muted transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {review.daysLogged} of 30 days logged
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}