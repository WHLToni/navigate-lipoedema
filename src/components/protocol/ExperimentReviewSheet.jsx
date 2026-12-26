import { motion } from "framer-motion";
import { X, ArrowRight, Check, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function Trend({ before, after }) {
  if (before == null || after == null) {
    return <span className="text-xs text-muted-foreground">Not enough logs</span>;
  }
  const diff = after - before;
  const better = diff < -0.2;
  const worse = diff > 0.2;
  const color = better ? "#003300" : worse ? "#FB4002" : "#6b7280";
  const label = better ? "Lower" : worse ? "Higher" : "No clear change";
  return (
    <div className="text-right">
      <p className="text-sm font-semibold" style={{ color }}>
        {before.toFixed(1)} <ArrowRight className="inline w-3 h-3 mx-0.5" /> {after.toFixed(1)}
      </p>
      <p className="text-[10px]" style={{ color }}>
        {label}
      </p>
    </div>
  );
}

export default function ExperimentReviewSheet({ item, review, onKeep, onStop, onContinue, onClose }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40" onClick={onClose}>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        className="bg-card w-full max-w-md rounded-t-3xl p-6 pb-10 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-1">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
              30-day experiment complete
            </p>
            <h3
              className="text-xl leading-tight"
              style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "#003300" }}
            >
              {item.name}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted flex-shrink-0">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="brand-rule" />

        <p className="text-xs text-muted-foreground mb-4">
          Here is what your own logs show, compared with the 30 days before you started.
        </p>

        <div className="rounded-2xl border border-border divide-y divide-border mb-4">
          <div className="flex items-center justify-between p-3">
            <span className="text-sm">Days logged</span>
            <span className="text-sm font-semibold">{review.daysLogged} of 30</span>
          </div>
          <div className="flex items-center justify-between p-3">
            <span className="text-sm">Symptom intensity</span>
            <Trend before={review.symptomBefore} after={review.symptomDuring} />
          </div>
          <div className="flex items-center justify-between p-3">
            <span className="text-sm">Pain score</span>
            <Trend before={review.painBefore} after={review.painDuring} />
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground mb-5">
          Lower is better for symptom and pain scores. Other things may have changed at the same
          time, so this is your own record to reflect on, not proof of cause.
        </p>

        <div className="space-y-2">
          <Button
            onClick={onKeep}
            className="w-full h-12 text-white font-medium"
            style={{ backgroundColor: "#003300" }}
          >
            <Check className="w-4 h-4 mr-2" /> Keep it in my protocol
          </Button>
          <Button
            variant="outline"
            onClick={onContinue}
            className="w-full h-12 border-2"
            style={{ borderColor: "#0a0a0a", color: "#0a0a0a" }}
          >
            <RotateCcw className="w-4 h-4 mr-2" /> Test another 30 days
          </Button>
          <button
            onClick={onStop}
            className="w-full h-11 flex items-center justify-center gap-2 text-sm font-medium rounded-full"
            style={{ color: "#FB4002" }}
          >
            <Trash2 className="w-4 h-4" /> Stop and remove it
          </button>
        </div>
      </motion.div>
    </div>
  );
}