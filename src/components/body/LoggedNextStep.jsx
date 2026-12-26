import { useNavigate } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LoggedNextStep({ onNext }) {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl p-4 mb-3" style={{ backgroundColor: "#CCFFCC" }}>
      <div className="flex items-start gap-2.5">
        <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "#003300" }} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-pakistani-green">
            Symptoms and pain logged for today
          </p>
          <p className="text-xs text-pakistani-green/70 mt-0.5">
            Next, log what you've done — triggers, habits or medication.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-3">
        <Button
          onClick={onNext}
          className="h-10 rounded-none text-white font-medium px-4"
          style={{ backgroundColor: "#FB4002" }}
        >
          Log what I've done <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
        <button
          onClick={() => navigate("/")}
          className="text-xs font-medium text-pakistani-green underline underline-offset-2 px-1"
        >
          Back to today
        </button>
      </div>
    </div>
  );
}