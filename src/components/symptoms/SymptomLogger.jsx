import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import SymptomRatingRow from "./SymptomRatingRow";
import SymptomHistory from "./SymptomHistory";
import { COMMON_SYMPTOMS } from "@/lib/symptoms";
import { Plus } from "lucide-react";

const todayKey = () => new Date().toISOString().split("T")[0];

export default function SymptomLogger({ onSaved }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logDate, setLogDate] = useState(todayKey());
  const [symptoms, setSymptoms] = useState([]);
  const [fatigue, setFatigue] = useState(5);
  const [h1, setH1] = useState(false);
  const [h2, setH2] = useState(false);
  const [notes, setNotes] = useState("");
  const [custom, setCustom] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const all = await base44.entities.SymptomLog.list("-log_date", 100);
    setLogs(all);
    setLoading(false);
    return all;
  };

  useEffect(() => {
    load();
  }, []);

  const applyLog = (log) => {
    setEditingId(log.id);
    setSymptoms(log.symptoms || []);
    setFatigue(log.fatigue ?? 5);
    setH1(!!log.antihistamine_h1);
    setH2(!!log.antihistamine_h2);
    setNotes(log.notes || "");
  };

  const resetForm = () => {
    setEditingId(null);
    setSymptoms([]);
    setFatigue(5);
    setH1(false);
    setH2(false);
    setNotes("");
  };

  // Prefill whichever day is selected so a re-save updates rather than duplicates.
  useEffect(() => {
    if (loading) return;
    const existing = logs.find((l) => l.log_date === logDate);
    if (existing) applyLog(existing);
    else resetForm();
  }, [logDate, loading]);

  const selectedNames = symptoms.map((s) => s.name);
  const available = COMMON_SYMPTOMS.filter((s) => !selectedNames.includes(s));

  const addSymptom = (name) => {
    if (!name || selectedNames.includes(name)) return;
    setSymptoms((prev) => [...prev, { name, severity: 5 }]);
    setSaved(false);
  };

  const addCustom = () => {
    const name = custom.trim();
    if (!name) return;
    addSymptom(name);
    setCustom("");
  };

  const handleSave = async () => {
    const payload = {
      log_date: logDate,
      symptoms,
      fatigue,
      antihistamine_h1: h1,
      antihistamine_h2: h2,
      notes: notes || null,
    };
    setSaving(true);
    setError("");
    try {
      let id = editingId;
      if (id) {
        try {
          await base44.entities.SymptomLog.update(id, payload);
        } catch {
          // The log we were updating is gone — save it as a new entry instead.
          const created = await base44.entities.SymptomLog.create(payload);
          id = created.id;
          setEditingId(id);
        }
      } else {
        const created = await base44.entities.SymptomLog.create(payload);
        id = created.id;
        setEditingId(id);
      }
      await load();
      setSaved(true);
      if (onSaved) onSaved();
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setError("Couldn't save your log. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (log) => {
    await base44.entities.SymptomLog.delete(log.id);
    const all = await load();
    if (log.log_date === logDate) {
      const remaining = all.find((l) => l.log_date === logDate);
      if (remaining) applyLog(remaining);
      else resetForm();
    }
  };

  const handleEditFromHistory = (log) => {
    setLogDate(log.log_date);
    applyLog(log);
  };

  if (loading) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border flex justify-center">
        <div
          className="w-6 h-6 border-4 border-muted rounded-full animate-spin"
          style={{ borderTopColor: "#FB4002" }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-card rounded-2xl p-5 border border-border space-y-4">
        <div className="flex items-center justify-between">
          <h3
            className="text-base text-pakistani-green"
            style={{ fontFamily: "var(--font-heading)", fontWeight: 800 }}
          >
            Today's Symptoms
          </h3>
          <Input
            type="date"
            value={logDate}
            onChange={(e) => setLogDate(e.target.value)}
            className="w-36 h-9 text-xs"
          />
        </div>

        {symptoms.length > 0 && (
          <div className="space-y-2">
            {symptoms.map((item) => (
              <SymptomRatingRow
                key={item.name}
                item={item}
                onChange={(v) =>
                  setSymptoms((prev) =>
                    prev.map((s) => (s.name === item.name ? { ...s, severity: v } : s))
                  )
                }
                onRemove={() =>
                  setSymptoms((prev) => prev.filter((s) => s.name !== item.name))
                }
              />
            ))}
          </div>
        )}

        {available.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Add a symptom</p>
            <div className="flex flex-wrap gap-2">
              {available.map((name) => (
                <button
                  key={name}
                  onClick={() => addSymptom(name)}
                  className="px-3 py-2 rounded-full text-xs font-medium border-2 transition-all"
                  style={{ borderColor: "#e0e0e0", color: "#555" }}
                >
                  <Plus className="w-3 h-3 inline mr-1" />
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder="Other symptom"
            className="flex-1"
          />
          <Button variant="outline" onClick={addCustom} disabled={!custom.trim()} className="h-9 px-4 text-xs">
            Add
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl p-5 border border-border space-y-5">
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium">Fatigue</span>
            <span className="text-sm font-medium" style={{ color: "#FB4002" }}>
              {fatigue}
            </span>
          </div>
          <Slider value={[fatigue]} onValueChange={([v]) => setFatigue(v)} min={1} max={10} step={1} />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>None</span>
            <span>Severe</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Antihistamines — taken today</p>
          <label className="flex items-center gap-3 p-3 rounded-lg border border-border">
            <Checkbox checked={h1} onCheckedChange={(c) => setH1(!!c)} />
            <span className="text-sm">H1 antihistamine taken</span>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-lg border border-border">
            <Checkbox checked={h2} onCheckedChange={(c) => setH2(!!c)} />
            <span className="text-sm">H2 antihistamine taken</span>
          </label>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Possible triggers, anything else"
            className="mt-1"
          />
        </div>

        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-12 text-white font-medium rounded-none"
          style={{ backgroundColor: saved || saving ? "#888" : "#FB4002" }}
        >
          {saving
            ? "Saving..."
            : saved
            ? "Saved ✓"
            : editingId
            ? "Update Symptom Log"
            : "Save Symptom Log"}
        </Button>

        {error && (
          <p className="text-xs text-center" style={{ color: "#FB4002" }}>
            {error}
          </p>
        )}
      </div>

      <SymptomHistory logs={logs} onEdit={handleEditFromHistory} onDelete={handleDelete} />
    </div>
  );
}