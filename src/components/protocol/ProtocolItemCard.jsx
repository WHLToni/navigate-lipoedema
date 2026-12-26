import { Check } from "lucide-react";
import { motion } from "framer-motion";
import HabitWhyTooltip from "@/components/habits/HabitWhyTooltip";

export default function ProtocolItemCard({
  habit,
  index,
  bg,
  isCompleted,
  isSkipped,
  isWeekly,
  isDoneThisWeek,
  isDoneToday,
  day,
  kept,
  onComplete,
  onSkip,
}) {
  const pct = Math.min(100, Math.round((day / 30) * 100));
  const showActions = !isDoneToday && !(isWeekly && isDoneThisWeek);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`rounded-xl p-3 transition-all ${bg} ${
        isCompleted
          ? "ring-1 ring-pakistani-green/30"
          : isSkipped
          ? "opacity-50"
          : "bg-card border border-border/60"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {isCompleted && (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "#FB4002" }}
            >
              <Check className="w-3 h-3 text-white" />
            </div>
          )}
          <div className="min-w-0">
            <span className={`text-sm font-medium ${isSkipped ? "line-through text-muted-foreground" : ""}`}>
              {habit.name}
            </span>
            <span className="ml-2 text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
              {isWeekly ? "weekly" : "daily"}
            </span>
            {isWeekly && isDoneThisWeek && (
              <span className="ml-1 text-[10px] text-pakistani-green font-medium">✓ done this week</span>
            )}
          </div>
          <HabitWhyTooltip habitName={habit.name} />
        </div>

        {showActions && (
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={onComplete}
              className="px-3 py-1.5 rounded-full text-white text-xs font-semibold hover:opacity-90 transition-opacity shadow-sm"
              style={{ backgroundColor: "#FB4002" }}
            >
              Done ✓
            </button>
            <button
              onClick={onSkip}
              className="px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-xs font-medium border border-border hover:opacity-80 transition-opacity"
            >
              Skip
            </button>
          </div>
        )}
      </div>

      {kept ? (
        <div className="flex items-center gap-1.5 text-xs" style={{ color: "#003300" }}>
          <Check className="w-3.5 h-3.5" /> Kept after a 30-day experiment
        </div>
      ) : (
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">30-day experiment</span>
            <span className="font-medium" style={{ color: "#FB4002" }}>
              {day > 30 ? "Review due" : `Day ${day} of 30`}
            </span>
          </div>
          <div className="h-1.5 rounded-none bg-white/60">
            <div
              className="h-1.5 rounded-none transition-all"
              style={{ width: `${pct}%`, backgroundColor: "#FB4002" }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}