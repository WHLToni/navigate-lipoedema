import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import useCycleData from "@/hooks/useCycleData";
import CycleStatusCard from "./CycleStatusCard";
import PeriodForm from "./PeriodForm";
import ManualCycleForm from "./ManualCycleForm";
import CycleHistory from "./CycleHistory";
import { dateKey } from "@/lib/cycle";
import { CalendarDays, Pencil } from "lucide-react";

export default function CycleTracker() {
  const { periods, overrides, forDate, loading, reload } = useCycleData();
  const today = new Date().toISOString().split("T")[0];
  const todayCycle = forDate(today);
  const todayOverride = overrides.find((o) => dateKey(o.entry_date) === today);

  const [mode, setMode] = useState(null);
  const [editingPeriod, setEditingPeriod] = useState(null);

  const savePeriod = async (data) => {
    if (editingPeriod) {
      await base44.entities.CycleLog.update(editingPeriod.id, data);
    } else {
      await base44.entities.CycleLog.create(data);
    }
    setMode(null);
    setEditingPeriod(null);
    await reload();
  };

  const saveManual = async (data) => {
    if (todayOverride) {
      await base44.entities.CycleDayEntry.update(todayOverride.id, data);
    } else {
      await base44.entities.CycleDayEntry.create({ ...data, entry_date: today });
    }
    setMode(null);
    await reload();
  };

  const deletePeriod = async (period) => {
    await base44.entities.CycleLog.delete(period.id);
    await reload();
  };

  const deleteOverride = async (entry) => {
    await base44.entities.CycleDayEntry.delete(entry.id);
    await reload();
  };

  if (loading) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border flex justify-center">
        <div className="w-6 h-6 border-4 border-muted rounded-full animate-spin" style={{ borderTopColor: "#FB4002" }} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <CycleStatusCard cycle={todayCycle} onEdit={() => setMode(mode === "manual" ? null : "manual")} />

      {mode === "manual" && (
        <ManualCycleForm
          initial={todayOverride}
          onSave={saveManual}
          onCancel={() => setMode(null)}
        />
      )}

      {mode === "period" && (
        <PeriodForm
          initial={editingPeriod}
          onSave={savePeriod}
          onCancel={() => {
            setMode(null);
            setEditingPeriod(null);
          }}
        />
      )}

      {!mode && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setEditingPeriod(null);
              setMode("period");
            }}
            className="flex-1 h-11 text-xs"
          >
            <CalendarDays className="w-3.5 h-3.5 mr-1.5" /> Log period
          </Button>
          <Button
            variant="outline"
            onClick={() => setMode("manual")}
            className="flex-1 h-11 text-xs"
          >
            <Pencil className="w-3.5 h-3.5 mr-1.5" /> Set day & phase
          </Button>
        </div>
      )}

      {todayOverride && !mode && (
        <button
          onClick={() => deleteOverride(todayOverride)}
          className="text-[10px] text-muted-foreground underline underline-offset-2"
        >
          Clear today's manual entry and use the estimate
        </button>
      )}

      <CycleHistory
        periods={periods}
        overrides={overrides}
        onEditPeriod={(p) => {
          setEditingPeriod(p);
          setMode("period");
        }}
        onDeletePeriod={deletePeriod}
        onDeleteOverride={deleteOverride}
      />
    </div>
  );
}