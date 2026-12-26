import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import SessionForm from "@/components/treatments/SessionForm";
import SessionHistory from "@/components/treatments/SessionHistory";

export default function SessionSection({ names }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const rows = await base44.entities.TreatmentSession.list("-session_date", 100);
    setSessions(rows);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (data) => {
    if (editing) await base44.entities.TreatmentSession.update(editing.id, data);
    else await base44.entities.TreatmentSession.create(data);
    setEditing(null);
    setShowForm(false);
    await load();
  };

  const remove = async (session) => {
    await base44.entities.TreatmentSession.delete(session.id);
    await load();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="text-base"
            style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "#003300" }}
          >
            Session detail
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Optional. For appointments and timed sessions worth remembering.
          </p>
        </div>
        {!showForm && (
          <Button
            variant="outline"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="h-9 px-4 text-xs flex-shrink-0"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Log
          </Button>
        )}
      </div>

      {showForm && (
        <SessionForm
          names={names}
          initial={editing}
          onSave={save}
          onCancel={() => {
            setEditing(null);
            setShowForm(false);
          }}
        />
      )}

      {loading ? (
        <div className="bg-card rounded-2xl p-6 border border-border flex justify-center">
          <div
            className="w-6 h-6 border-4 border-muted rounded-full animate-spin"
            style={{ borderTopColor: "#FB4002" }}
          />
        </div>
      ) : (
        <SessionHistory
          sessions={sessions}
          onEdit={(session) => {
            setEditing(session);
            setShowForm(true);
          }}
          onDelete={remove}
        />
      )}
    </div>
  );
}