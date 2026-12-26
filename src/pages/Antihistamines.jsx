import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import TreatmentTracker from "@/components/treatment/TreatmentTracker";

export default function Antihistamines() {
  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="px-5 pt-10 pb-4">
        <Link
          to="/medication"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Medication
        </Link>
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-0.5">
          Treatment Details
        </p>
        <h1
          className="text-4xl"
          style={{ fontFamily: "var(--font-display)", color: "#0a0a0a", lineHeight: 1.1 }}
        >
          Antihistamines
        </h1>
        <div className="brand-rule" />
        <p className="text-sm text-muted-foreground">
          Your H1 and H2 regimens, dose changes and dates. Daily use is ticked on the Symptom Map.
        </p>
      </div>

      <div className="px-5">
        <TreatmentTracker treatmentType="Antihistamine" />
      </div>
    </div>
  );
}