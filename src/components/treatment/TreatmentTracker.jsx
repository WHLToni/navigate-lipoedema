import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import TreatmentPeriodForm from "./TreatmentPeriodForm";
import DoseEventForm from "./DoseEventForm";
import TreatmentHistory from "./TreatmentHistory";
import { Plus } from "lucide-react";

export default function TreatmentTracker({ treatmentType = "HRT" }) {
  const [periods, setPeriods] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(null);
  const [editingPeriod, setEditingPeriod] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);

  const load = async () => {
    const [allPeriods, allEvents] = await Promise.all([
      base44.entities.TreatmentPeriod.list("-start_date", 200),
      base44.entities.DoseEvent.list("-event_date", 400),
    ]);
    setPeriods(allPeriods);
    setEvents(allEvents);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const closeForms = () => {
    setMode(null);
    setEditingPeriod(null);
    setEditingEvent(null);
  };

  const savePeriod = async (data) => {
    if (editingPeriod) await base44.entities.TreatmentPeriod.update(editingPeriod.id, data);
    else await base44.entities.TreatmentPeriod.create(data);
    closeForms();
    await load();
  };

  const saveEvent = async (data) => {
    if (editingEvent) await base44.entities.DoseEvent.update(editingEvent.id, data);
    else await base44.entities.DoseEvent.create(data);
    closeForms();
    await load();
  };

  const deletePeriod = async (period) => {
    await base44.entities.TreatmentPeriod.delete(period.id);
    await load();
  };

  const deleteEvent = async (event) => {
    await base44.entities.DoseEvent.delete(event.id);
    await load();
  };

  const typePeriods = periods.filter((p) => p.treatment_type === treatmentType);
  const typeEvents = events.filter((e) => e.treatment_type === treatmentType);

  if (loading) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border flex justify-center">
        <div className="w-6 h-6 border-4 border-muted rounded-full animate-spin" style={{ borderTopColor: "#FB4002" }} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-foreground">
          Treatment details
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {treatmentType === "HRT"
            ? "Add each hormone treatment/product once - product, dose and route - using the Add a New Treatment button below. Then log any changes to that treatment (e.g. dosage change, or frequency change) using the Log a Change button below."
            : "Add each antihistamine once — product and dose. Then log only the changes, not the same details again."}
        </p>
      </div>

      {mode === "period" && (
        <TreatmentPeriodForm
          treatmentType={treatmentType}
          initial={editingPeriod}
          onSave={savePeriod}
          onCancel={closeForms}
        />
      )}

      {mode === "event" && (
        <DoseEventForm
          treatmentType={treatmentType}
          initial={editingEvent}
          periods={typePeriods}
          onSave={saveEvent}
          onCancel={closeForms}
        />
      )}

      {!mode && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setMode("period")}
            className="flex-1 h-11 text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Add a new treatment
          </Button>
          <Button
            variant="outline"
            onClick={() => setMode("event")}
            className="flex-1 h-11 text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Log a change
          </Button>
        </div>
      )}

      <TreatmentHistory
        periods={typePeriods}
        events={typeEvents}
        onEditPeriod={(p) => {
          setEditingPeriod(p);
          setMode("period");
        }}
        onDeletePeriod={deletePeriod}
        onEditEvent={(e) => {
          setEditingEvent(e);
          setMode("event");
        }}
        onDeleteEvent={deleteEvent}
      />

      {typePeriods.length === 0 && typeEvents.length === 0 && !mode && (
        <p className="text-xs text-muted-foreground text-center py-3">
          Nothing recorded yet for {treatmentType === "HRT" ? "HRT" : "antihistamines"}.
        </p>
      )}
    </div>
  );
}