import { CheckCircle2, Circle } from "lucide-react";

export default function TodayChecklist({ tasks, onAction }) {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      <p className="px-4 pt-4 pb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
        Log today
      </p>
      {tasks.map((task) => {
        const Icon = task.icon;
        return (
          <button
            key={task.key}
            onClick={() => onAction(task)}
            className="w-full flex items-center gap-3 px-4 py-3 text-left border-t border-border transition-colors hover:bg-muted/60"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: task.done ? "#CCFFCC" : "#f3f4f6" }}
            >
              <Icon className="w-4 h-4" style={{ color: task.done ? "#003300" : "#6b7280" }} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                {task.optional && !task.done && (
                  <span className="text-[9px] uppercase tracking-wide text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full flex-shrink-0">
                    Optional
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                {task.done ? task.doneLabel : task.detail}
              </p>
            </div>

            {task.done ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: "#16a34a" }} />
            ) : (
              <Circle className="w-5 h-5 flex-shrink-0" style={{ color: "#d1d5db" }} />
            )}
          </button>
        );
      })}
    </div>
  );
}