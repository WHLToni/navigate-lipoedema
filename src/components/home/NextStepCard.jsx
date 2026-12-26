import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function NextStepCard({ task, onAction }) {
  if (!task) {
    return (
      <div className="rounded-2xl p-5 border border-border bg-tea-green/40 flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "#003300" }} />
        <div>
          <h2 className="text-lg text-pakistani-green" style={{ fontFamily: "var(--font-heading)", fontWeight: 800 }}>
            Today is logged
          </h2>
          <p className="text-xs text-pakistani-green/70 mt-0.5">
            Everything for today has a record. You can still add or change anything below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl p-5" style={{ backgroundColor: "#0a0a0a" }}>
      <p className="text-[10px] uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.5)" }}>
        Next step
      </p>
      <h2 className="text-2xl text-white mt-1 leading-tight" style={{ fontFamily: "var(--font-display)" }}>
        {task.title}
      </h2>
      <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.65)" }}>
        {task.detail}
      </p>
      <Button
        onClick={() => onAction(task)}
        className="mt-4 h-11 rounded-none text-white font-medium px-6"
        style={{ backgroundColor: "#FB4002" }}
      >
        {task.cta} <ArrowRight className="w-4 h-4 ml-1.5" />
      </Button>
    </div>
  );
}