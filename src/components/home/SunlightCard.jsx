import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sun } from "lucide-react";

export default function SunlightCard({ existing, onSaved }) {
  const [saving, setSaving] = useState(false);
  const logged = existing?.morning_sunlight;

  const save = async (value) => {
    setSaving(true);
    try {
      if (existing) {
        await base44.entities.DailyCheckIn.update(existing.id, { morning_sunlight: value });
      } else {
        const today = new Date().toISOString().split("T")[0];
        await base44.entities.DailyCheckIn.create({
          check_in_type: "morning",
          check_in_date: today,
          morning_sunlight: value,
        });
      }
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-card rounded-2xl p-4 border border-border">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-tea-green flex items-center justify-center flex-shrink-0">
          <Sun className="w-4 h-4 text-pakistani-green" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm text-pakistani-green" style={{ fontFamily: "var(--font-heading)", fontWeight: 800 }}>
              Morning sunlight
            </h3>
            <span className="text-[9px] uppercase tracking-wide text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
              Optional
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {logged === undefined
              ? "Did you get 15+ minutes outside?"
              : logged
              ? "Logged: 15+ minutes outside today"
              : "Logged: no time outside today"}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => save(true)}
          disabled={saving}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all border-2 ${
            logged === true
              ? "bg-tea-green text-pakistani-green border-pakistani-green"
              : "bg-muted text-muted-foreground border-transparent"
          }`}
        >
          ☀️ Yes
        </button>
        <button
          onClick={() => save(false)}
          disabled={saving}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all border-2 ${
            logged === false
              ? "bg-misty-rose text-pakistani-green border-pakistani-green"
              : "bg-muted text-muted-foreground border-transparent"
          }`}
        >
          🌙 No
        </button>
      </div>
    </div>
  );
}