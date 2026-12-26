import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Dumbbell, Salad, Sun, FlaskConical, Pill, Sparkles, Plus, Info, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import HabitConfigModal from "./HabitConfigModal";

const HABIT_LIBRARY = {
  "Physical Therapies": [
    "Dry Brushing",
    "Vibration — Massage Gun",
    "60Hz/128Hz Vibration — Tuning Fork",
    "Vibration Plate",
    "Compression (Garments/Boots)",
    "MLD Therapy",
    "Swimming/Ocean",
    "Weight Lifting",
  ],
  "Clinic Treatments": [
    "Compression Bandaging",
    "Pneumatic Compression Pump",
    "Ultrasound Cavitation",
    "Shockwave Therapy",
    "Lymphatic Taping",
  ],
  Metabolic: [
    "Keto Diet",
    "Anti-Inflammatory Diet",
    "Low Histamine Diet",
  ],
  "Circadian / Environmental": [
    "Morning Sun (15+ min)",
    "Cold Therapy — Ocean/Pool",
    "Cold Therapy — Ice Bath",
  ],
  Supplements: [
    "Vitamin C",
    "Pine Bark Extract / Bioflavonoids",
    "Quercetin",
    "Butcher's Broom",
    "L-Arginine",
    "Magnesium",
  ],
  Medication: [
    "GLP-1 Protocol",
    "H1 Antihistamine — Morning",
    "H1 Antihistamine — Evening",
    "H2 Antihistamine — Morning",
    "H2 Antihistamine — Evening",
    "Hormone Therapy — Estrogen",
    "Hormone Therapy — Progesterone",
  ],
};

const CATEGORY_ICONS = {
  "Physical Therapies": Dumbbell,
  "Clinic Treatments": Sparkles,
  Metabolic: Salad,
  "Circadian / Environmental": Sun,
  Supplements: FlaskConical,
  Medication: Pill,
};

const CATEGORY_COLORS = {
  "Physical Therapies": "#CCFFCC",
  "Clinic Treatments": "#FFE5E6",
  Metabolic: "#FFE5E6",
  "Circadian / Environmental": "#CCFFCC",
  Supplements: "#FFE5E6",
  Medication: "#FFCCFF",
};

const HABIT_WHY = {
  "Dry Brushing": "Stimulates initial lymphatics near the skin surface to encourage movement of stagnant interstitial fluid.",
  "Vibration — Massage Gun": "Uses mechanical oscillation to help thin thickened lymph fluid (thixotropy) for easier transport.",
  "60Hz/128Hz Vibration — Tuning Fork": "Targeted frequency to assist with localized lymphatic clearance and tissue softening.",
  "Vibration Plate": "High-frequency whole-body vibration is thought to assist lymphatic pumping and reduce fluid retention.",
  "Compression (Garments/Boots)": "Provides counter-pressure to reduce capillary leakiness and assist the muscle pump in moving fluid upward.",
  "MLD Therapy": "Manually reroutes lymphatic fluid around congested areas to functional nodes, reducing tissue pressure.",
  "Swimming/Ocean": "Utilizes natural hydrostatic pressure to provide gentle, full-body compression supporting lymphatic return.",
  "Weight Lifting": "Muscle contractions act as a pump for the lymphatic system, and building strength supports joints and mobility without relying on heavy loading.",
  "Compression Bandaging": "Short-stretch bandaging applies firmer, layered pressure than garments, often used before a garment refit or during a flare.",
  "Pneumatic Compression Pump": "Sequenced air chambers mimic the muscle pump and lymphangion contractions to move fluid proximally.",
  "Ultrasound Cavitation": "Focused ultrasound is used in some clinics on fibrotic, nodular tissue. Evidence is still limited, so record your own response.",
  "Shockwave Therapy": "Acoustic pulses are used in some clinics on hardened or painful tissue. Evidence is still limited, so record your own response.",
  "Lymphatic Taping": "Elastic tape lifts the skin slightly to encourage superficial lymphatic flow between sessions.",
  "Keto Diet": "Lowers insulin and shifts the body away from sodium-water retention in fat cells.",
  "Anti-Inflammatory Diet": "Reduces systemic inflammation, which is thought to drive tissue swelling and progression.",
  "Keto/Anti-Inflammatory Diet": "Lowers systemic inflammation and stabilizes insulin to reduce sodium-water retention in fat cells.",
  "Low Histamine Diet": "Reduces mast cell activation often associated with Lipedema, lowering tissue swelling and itchiness.",
  "GLP-1 Protocol": "May assist by reducing systemic inflammation and improving disrupted metabolic signaling in Lipedema tissue.",
  "Morning Sun (15+ min)": "Morning light regulates cortisol rhythms and improves circadian alignment, which affects inflammation.",
  "Cold Therapy — Ocean/Pool": "Cold exposure reduces acute inflammation and activates the sympathetic system to tighten tissue.",
  "Cold Therapy — Ice Bath": "Intense cold constricts blood vessels and reduces inflammatory cytokines in affected tissue.",
  "Vitamin C": "Essential for collagen synthesis to strengthen the basement membrane of blood vessels, reducing capillary leakiness.",
  "Pine Bark Extract / Bioflavonoids": "Improves microcirculation and strengthens the walls of small veins and lymphatics.",
  "Quercetin": "Acts as a mast cell stabilizer to reduce the release of histamines that cause tissue swelling and pain.",
  "Butcher's Broom": "Increases venous tone and helps reduce the permeability of the vascular system.",
  "L-Arginine": "Supports nitric oxide production to help reduce leakiness of vessels and improve lymphatic pumping.",
  "Magnesium": "Assists in reducing muscle tension and supporting cellular pumps that regulate fluid balance.",
  "H1 Antihistamine — Morning": "Blocks H1 histamine receptors, which is the usual first step in calming mast-cell driven swelling, flushing and itching during the day.",
  "H1 Antihistamine — Evening": "An evening H1 dose keeps histamine blocked overnight, when many people notice itching, flushing or restless sleep.",
  "H2 Antihistamine — Morning": "Targets H2 receptors in the gut, often paired with an H1 antihistamine for histamine-related stomach symptoms.",
  "H2 Antihistamine — Evening": "An evening H2 dose covers overnight reflux and gut symptoms linked to histamine release.",
  "Hormone Therapy — Estrogen": "Estrogen is often taken in the morning. Responses vary — some notice improvement, others report worsening lipoedema — so tracking shows your own pattern.",
  "Hormone Therapy — Progesterone": "Progesterone is often taken in the evening, though timing depends on your doctor's advice. Record it to see how it lines up with your symptoms.",
};

const TIME_SLOT_EMOJI = { morning: "☀️", evening: "🌙", anytime: "🕐" };

function HabitChip({ habit, selected, timeSlot, cadence, onToggle }) {
  const [expanded, setExpanded] = useState(false);
  const why = HABIT_WHY[habit];

  return (
    <div
      className={`rounded-xl border-2 transition-all text-xs font-medium overflow-hidden ${
        selected ? "border-[#0202FB] bg-white" : "border-white bg-white"
      }`}
    >
      <div className="flex items-center gap-1 px-3 py-2">
        <button
          onClick={() => onToggle(habit)}
          className={`flex-1 text-left font-medium ${selected ? "text-[#0202FB]" : "text-foreground"}`}
        >
          {habit}
          {selected && timeSlot && (
            <span className="block text-[10px] text-muted-foreground mt-0.5 font-normal">
              {TIME_SLOT_EMOJI[timeSlot]} {timeSlot} · {cadence}
            </span>
          )}
        </button>
        {why && (
          <button
            onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v); }}
            className="p-0.5 rounded-full hover:bg-gray-100 transition-colors flex-shrink-0"
          >
            {expanded
              ? <ChevronUp className="w-3.5 h-3.5" style={{ color: '#003300' }} />
              : <Info className="w-3.5 h-3.5" style={{ color: '#003300' }} />
            }
          </button>
        )}
      </div>
      <AnimatePresence>
        {expanded && why && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="px-3 pb-2.5 text-xs leading-relaxed border-t border-gray-100 pt-2" style={{ color: '#003300' }}>
              {why}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HabitLibrarySheet({ activeHabits, onSave, onClose }) {
  // activeHabits is now an array of objects: { name, cadence, time_slot }
  // normalize in case old data is still strings
  const normalize = (h) => typeof h === "string" ? { name: h, cadence: "daily", time_slot: "anytime" } : h;
  const [selected, setSelected] = useState(activeHabits.map(normalize));
  const [configuringHabit, setConfiguringHabit] = useState(null);
  const [custom, setCustom] = useState("");

  const addCustom = () => {
    const name = custom.trim();
    if (!name) return;
    if (selected.some((h) => h.name === name)) {
      setCustom("");
      return;
    }
    setConfiguringHabit(name);
    setCustom("");
  };

  const isSelected = (habit) => selected.some((h) => h.name === habit);

  const handleChipTap = (habit) => {
    if (isSelected(habit)) {
      // Deselect immediately
      setSelected((prev) => prev.filter((h) => h.name !== habit));
    } else {
      // Open config modal
      setConfiguringHabit(habit);
    }
  };

  const handleConfigConfirm = (habitObj) => {
    setSelected((prev) => {
      const without = prev.filter((h) => h.name !== habitObj.name);
      return [...without, habitObj];
    });
    setConfiguringHabit(null);
  };

  return (
    <div className="fixed inset-0 bg-background z-[70] overflow-y-auto">
      {/* Sticky header */}
      <div className="sticky top-0 bg-background z-20 border-b border-border">
        <div className="flex items-center gap-3 px-5 pt-10 pb-4">
          <button onClick={onClose} className="p-2 rounded-full hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5" style={{ color: '#003300' }} />
          </button>
          <div>
            <h1 className="font-heading text-2xl" style={{ color: '#003300' }}>Conservative Therapies</h1>
            <p className="text-xs text-muted-foreground">Tap a therapy to set its schedule and add it to your protocol.</p>
          </div>
        </div>
      </div>

      {/* Habit categories */}
      <div className="px-5 py-4">
        {Object.entries(HABIT_LIBRARY).map(([category, habits]) => {
          const Icon = CATEGORY_ICONS[category] || Sun;
          const bgColor = CATEGORY_COLORS[category];
          return (
            <div key={category} className="mb-5 rounded-2xl p-4" style={{ backgroundColor: bgColor }}>
              <div className="flex items-center gap-2 mb-3">
                <Icon className="w-4 h-4" style={{ color: '#003300' }} />
                <h4 className="text-sm font-semibold" style={{ color: '#003300' }}>{category}</h4>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {habits.map((habit) => {
                  const sel = selected.find((h) => h.name === habit);
                  return (
                    <HabitChip
                      key={habit}
                      habit={habit}
                      selected={!!sel}
                      timeSlot={sel?.time_slot}
                      cadence={sel?.cadence}
                      onToggle={handleChipTap}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="mb-5 rounded-2xl p-4" style={{ backgroundColor: "#FFCCFF" }}>
          <div className="flex items-center gap-2 mb-3">
            <Plus className="w-4 h-4" style={{ color: "#003300" }} />
            <h4 className="text-sm font-semibold" style={{ color: "#003300" }}>
              Add your own
            </h4>
          </div>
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
              placeholder="e.g. Kinesiology session"
              className="flex-1 bg-white"
            />
            <Button
              onClick={addCustom}
              disabled={!custom.trim()}
              className="h-9 px-4 text-xs text-white"
              style={{ backgroundColor: "#0202FB" }}
            >
              Add
            </Button>
          </div>
        </div>

        <Button
          onClick={() => onSave(selected)}
          className="w-fit px-10 mx-auto block mt-10 mb-20 h-14 rounded-full font-heading text-base text-white"
          style={{ backgroundColor: '#0202FB' }}
        >
          Save Protocol ({selected.length} therapies)
        </Button>
      </div>

      {/* Config Modal */}
      <AnimatePresence>
        {configuringHabit && (
          <HabitConfigModal
            habitName={configuringHabit}
            existing={selected.find((h) => h.name === configuringHabit)}
            onConfirm={handleConfigConfirm}
            onCancel={() => setConfiguringHabit(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}