export default function TodayProgress({ done, total }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="bg-card rounded-2xl p-4 border border-border">
      <div className="flex items-baseline justify-between mb-2">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
          Today's logging
        </p>
        <p className="text-xs font-semibold" style={{ color: "#FB4002" }}>
          {done} of {total}
        </p>
      </div>
      <div className="h-1.5 bg-muted">
        <div
          className="h-1.5 transition-all"
          style={{ width: `${pct}%`, backgroundColor: "#FB4002" }}
        />
      </div>
    </div>
  );
}