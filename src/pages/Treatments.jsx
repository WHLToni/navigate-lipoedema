import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Plus, ChevronRight, Pill, Droplets, Syringe } from "lucide-react";
import TreatmentSetup from "@/components/treatments/TreatmentSetup";
import TreatmentList from "@/components/treatments/TreatmentList";
import SessionForm from "@/components/treatments/SessionForm";
import SessionHistory from "@/components/treatments/SessionHistory";

export default function Treatments() {
  const [treatments, setTreatments] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [allTreatments, allSessions] = await Promise.all([
      base44.entities.Treatment.list("name", 100),
      base44.entities.TreatmentSession.list("-session_date", 100),
    ]);
    setTreatments(allTreatments);
    setSessions(allSessions);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const addTreatment = async (name, category) => {
    await base44.entities.Treatment.create({
      name,
      category,
      is_custom: category === "Custom",
      active: true,
    });
    await load();
  };

  const removeTreatment = async (treatment) => {
    await base44.entities.Treatment.delete(treatment.id);
    await load();
  };

  const saveSession = async (data) => {
    if (editing) await base44.entities.TreatmentSession.update(editing.id, data);
    else await base44.entities.TreatmentSession.create(data);
    setEditing(null);
    setShowForm(false);
    await load();
  };

  const deleteSession = async (session) => {
    await base44.entities.TreatmentSession.delete(session.id);
    await load();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div
          className="w-8 h-8 border-4 border-muted rounded-full animate-spin"
          style={{ borderTopColor: "#FB4002" }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="max-w-xl mx-auto px-5 pt-10 pb-4">
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-0.5">
          What you're doing
        </p>
        <h1
          className="text-4xl"
          style={{ fontFamily: "var(--font-display)", color: "#0a0a0a", lineHeight: 1.1 }}
        >
          Treatments
        </h1>
        <div className="brand-rule" />
        <p className="text-sm text-muted-foreground">
          Track what you use and how it goes. Your own record — timing never proves cause.
        </p>
      </div>

      <div className="max-w-xl mx-auto px-5 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              className="text-base"
              style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "#003300" }}
            >
              Your treatments
            </h2>
            {!showSetup && (
              <button
                onClick={() => setShowSetup(true)}
                className="text-xs font-medium flex items-center gap-1"
                style={{ color: "#FB4002" }}
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            )}
          </div>

          {showSetup && (
            <TreatmentSetup
              treatments={treatments}
              onAdd={addTreatment}
              onClose={() => setShowSetup(false)}
            />
          )}

          <TreatmentList treatments={treatments} onRemove={removeTreatment} />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              className="text-base"
              style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "#003300" }}
            >
              Sessions
            </h2>
            {!showForm && (
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(null);
                  setShowForm(true);
                }}
                className="h-9 px-4 text-xs"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Log a session
              </Button>
            )}
          </div>

          {showForm && (
            <SessionForm
              treatments={treatments}
              initial={editing}
              onSave={saveSession}
              onCancel={() => {
                setEditing(null);
                setShowForm(false);
              }}
            />
          )}

          <SessionHistory
            sessions={sessions}
            onEdit={(session) => {
              setEditing(session);
              setShowForm(true);
            }}
            onDelete={deleteSession}
          />
        </div>

        <div>
          <h2
            className="text-base mb-1"
            style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "#003300" }}
          >
            Optional tracking areas
          </h2>
          <p className="text-xs text-muted-foreground mb-3">
            Only relevant if you use them. Nothing here is required.
          </p>
          <div className="space-y-2">
            <AreaLink
              to="/hrt"
              icon={Pill}
              title="Hormone therapy"
              sub="Hormone treatments and dose changes"
            />
            <AreaLink
              to="/medication"
              icon={Syringe}
              title="GLP-1 injections"
              sub="Injection log and protocol"
            />
            <AreaLink
              to="/antihistamines"
              icon={Droplets}
              title="Antihistamines"
              sub="H1 and H2 regimens, doses and dates"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AreaLink({ to, icon: Icon, title, sub }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card transition-colors hover:bg-muted"
    >
      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-pakistani-green" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-pakistani-green">{title}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground" />
    </Link>
  );
}