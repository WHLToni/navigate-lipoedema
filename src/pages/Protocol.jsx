import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Plus, ChevronDown, ChevronRight, Pill, Droplets, Syringe } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import HabitLibrarySheet from "@/components/habits/HabitLibrarySheet";
import TriggerLogger from "@/components/habits/TriggerLogger";
import ProtocolItemCard from "@/components/protocol/ProtocolItemCard";
import SessionSection from "@/components/protocol/SessionSection";
import ExperimentReviewCard from "@/components/protocol/ExperimentReviewCard";
import ExperimentReviewSheet from "@/components/protocol/ExperimentReviewSheet";
import { startDate, dayOfExperiment, isDueForReview, buildReview } from "@/lib/experiments";

const TIME_SLOT_CONFIG = {
  morning: { label: "Morning", emoji: "☀️", bg: "bg-tea-green/40" },
  evening: { label: "Evening", emoji: "🌙", bg: "bg-shampoo/50" },
  anytime: { label: "Anytime", emoji: "🕐", bg: "bg-muted/50" },
};
const SLOT_ORDER = ["morning", "anytime", "evening"];

const normalizeItem = (item) =>
  typeof item === "string" ? { name: item, cadence: "daily", time_slot: "anytime" } : item;

export default function Protocol() {
  const [profile, setProfile] = useState(null);
  const [todayLogs, setTodayLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [symptomLogs, setSymptomLogs] = useState([]);
  const [regionLogs, setRegionLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showTriggers, setShowTriggers] = useState(false);
  const [reviewing, setReviewing] = useState(null);

  const today = new Date().toISOString().split("T")[0];
  const dayOfWeek = new Date().getDay();
  const hour = new Date().getHours();
  const isEvening = hour >= 17;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [profiles, logs, symptoms, regions] = await Promise.all([
      base44.entities.UserProfile.filter({}),
      base44.entities.HabitLog.filter({}),
      base44.entities.SymptomLog.filter({}),
      base44.entities.BodyRegionLog.filter({}),
    ]);
    if (profiles.length > 0) setProfile(profiles[0]);
    setAllLogs(logs);
    setTodayLogs(logs.filter((l) => l.log_date?.startsWith(today)));
    setSymptomLogs(symptoms);
    setRegionLogs(regions);
    setLoading(false);
  };

  const logItem = async (itemName, status) => {
    const entry = {
      habit_name: itemName,
      category: "Protocol",
      status,
      log_date: new Date().toISOString(),
    };
    await base44.entities.HabitLog.create(entry);
    setTodayLogs((prev) => [...prev, entry]);
    setAllLogs((prev) => [...prev, entry]);
  };

  const isCompletedThisWeek = (itemName) => {
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);
    const weekStart = startOfWeek.toISOString().split("T")[0];
    return allLogs.some(
      (l) =>
        l.habit_name === itemName &&
        l.status === "completed" &&
        l.log_date?.split("T")[0] >= weekStart
    );
  };

  const saveItems = async (next) => {
    await base44.entities.UserProfile.update(profile.id, { active_habits: next });
    setProfile((prev) => ({ ...prev, active_habits: next }));
  };

  const handleSaveProtocol = async (selected) => {
    if (!profile) return;
    const existing = {};
    items.forEach((h) => {
      existing[h.name] = h;
    });
    const merged = selected.map((h) => {
      const prev = existing[h.name];
      return {
        ...h,
        started_date: prev ? startDate(prev, allLogs, profile) : today,
        experiment_status: prev?.experiment_status || "testing",
      };
    });
    await saveItems(merged);
    setShowLibrary(false);
  };

  const keepExperiment = async (item) => {
    await saveItems(
      items.map((h) =>
        h.name === item.name
          ? {
              ...h,
              started_date: startDate(h, allLogs, profile),
              experiment_status: "kept",
            }
          : h
      )
    );
    setReviewing(null);
  };

  const stopExperiment = async (item) => {
    await saveItems(items.filter((h) => h.name !== item.name));
    setReviewing(null);
  };

  const continueExperiment = async (item) => {
    await saveItems(
      items.map((h) =>
        h.name === item.name
          ? { ...h, started_date: today, experiment_status: "testing" }
          : h
      )
    );
    setReviewing(null);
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

  const items = (profile?.active_habits || []).map(normalizeItem);
  const dueItems = items
    .filter((h) => isDueForReview(h, allLogs, profile))
    .map((item) => ({
      item,
      review: buildReview(
        item,
        startDate(item, allLogs, profile),
        allLogs,
        symptomLogs,
        regionLogs
      ),
    }));
  const reviewingData = reviewing
    ? {
        item: reviewing,
        review: buildReview(
          reviewing,
          startDate(reviewing, allLogs, profile),
          allLogs,
          symptomLogs,
          regionLogs
        ),
      }
    : null;
  const loggedToday = todayLogs.map((l) => l.habit_name);
  const grouped = SLOT_ORDER.reduce((acc, slot) => {
    acc[slot] = items.filter((h) => (h.time_slot || "anytime") === slot);
    return acc;
  }, {});

  const completedCount = todayLogs.filter((l) => l.status === "completed").length;
  const skippedCount = todayLogs.filter((l) => l.status === "skipped").length;
  const remainingCount = items.filter((h) => {
    if (h.cadence === "weekly") return !isCompletedThisWeek(h.name);
    return !loggedToday.includes(h.name);
  }).length;

  return (
    <div className={`min-h-screen ${isEvening ? "bg-shampoo/20" : "bg-background"}`}>
      <div className="max-w-xl mx-auto px-5 pt-10 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-0.5">
              Everything you use and do
            </p>
            <h1
              className="text-4xl"
              style={{ fontFamily: "var(--font-display)", color: "#0a0a0a", lineHeight: 1.1 }}
            >
              My Protocol
            </h1>
            <div className="brand-rule" />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLibrary(true)}
            className="border-2 mt-2"
            style={{ borderColor: "#0a0a0a", color: "#0a0a0a" }}
          >
            <Plus className="w-4 h-4 mr-1" /> Edit
          </Button>
        </div>
      </div>

      <div className="max-w-xl mx-auto">
        <ExperimentReviewCard dueItems={dueItems} onReview={setReviewing} />

        {items.length > 0 && (
          <div className="px-5 mb-5">
            <div className="flex gap-3">
              <div className="flex-1 bg-tea-green rounded-xl p-3 text-center">
                <p
                  className="text-2xl text-pakistani-green"
                  style={{ fontFamily: "var(--font-heading)", fontWeight: 800 }}
                >
                  {completedCount}
                </p>
                <p className="text-xs text-pakistani-green/70">Done</p>
              </div>
              <div className="flex-1 bg-muted rounded-xl p-3 text-center">
                <p
                  className="text-2xl text-muted-foreground"
                  style={{ fontFamily: "var(--font-heading)", fontWeight: 800 }}
                >
                  {skippedCount}
                </p>
                <p className="text-xs text-muted-foreground">Skipped</p>
              </div>
              <div className="flex-1 bg-misty-rose rounded-xl p-3 text-center">
                <p
                  className="text-2xl"
                  style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "#FB4002" }}
                >
                  {remainingCount}
                </p>
                <p className="text-xs text-muted-foreground">Remaining</p>
              </div>
            </div>
          </div>
        )}

        {items.length === 0 && (
          <div className="px-5">
            <div className="bg-card rounded-2xl p-8 border border-border text-center">
              <p className="text-muted-foreground text-sm mb-3">
                Nothing in your protocol yet. Add the treatments and daily habits you use.
              </p>
              <Button
                onClick={() => setShowLibrary(true)}
                className="text-white"
                style={{ backgroundColor: "#FB4002" }}
              >
                <Plus className="w-4 h-4 mr-2" /> Add to my protocol
              </Button>
            </div>
          </div>
        )}

        {SLOT_ORDER.map((slot) => {
          const slotItems = grouped[slot];
          if (slotItems.length === 0) return null;
          const cfg = TIME_SLOT_CONFIG[slot];
          return (
            <div key={slot} className="px-5 mb-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base">{cfg.emoji}</span>
                <h2
                  className="text-base text-pakistani-green"
                  style={{ fontFamily: "var(--font-heading)", fontWeight: 800 }}
                >
                  {cfg.label}
                </h2>
              </div>
              <div className="space-y-3">
                {slotItems.map((habit, i) => {
                  const isWeekly = habit.cadence === "weekly";
                  const isDoneToday = loggedToday.includes(habit.name);
                  const isDoneThisWeek = isWeekly && isCompletedThisWeek(habit.name);
                  const logEntry = todayLogs.find((l) => l.habit_name === habit.name);
                  const isCompleted = isWeekly
                    ? isDoneThisWeek
                    : isDoneToday && logEntry?.status === "completed";
                  const isSkipped = isDoneToday && logEntry?.status === "skipped";
                  return (
                    <ProtocolItemCard
                      key={habit.name}
                      habit={habit}
                      index={i}
                      bg={cfg.bg}
                      isCompleted={isCompleted}
                      isSkipped={isSkipped}
                      isWeekly={isWeekly}
                      isDoneThisWeek={isDoneThisWeek}
                      isDoneToday={isDoneToday}
                      day={dayOfExperiment(startDate(habit, allLogs, profile))}
                      kept={habit.experiment_status === "kept"}
                      onComplete={() => logItem(habit.name, "completed")}
                      onSkip={() => logItem(habit.name, "skipped")}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}

        {isEvening && items.length > 0 && (
          <div className="px-5 mt-2 mb-5">
            <Button
              variant="outline"
              onClick={() => setShowTriggers(true)}
              className="mx-auto h-12 border-2 rounded-none px-8 flex"
              style={{ borderColor: "#0a0a0a", color: "#0a0a0a" }}
            >
              Log Today's Triggers <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        <div className="px-5 mb-6">
          <SessionSection names={items.map((h) => h.name)} />
        </div>

        <div className="px-5 mb-10">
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

      {showLibrary && (
        <HabitLibrarySheet
          activeHabits={items}
          onSave={handleSaveProtocol}
          onClose={() => setShowLibrary(false)}
        />
      )}

      <AnimatePresence>
        {showTriggers && <TriggerLogger onClose={() => setShowTriggers(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {reviewingData && (
          <ExperimentReviewSheet
            item={reviewingData.item}
            review={reviewingData.review}
            onKeep={() => keepExperiment(reviewingData.item)}
            onStop={() => stopExperiment(reviewingData.item)}
            onContinue={() => continueExperiment(reviewingData.item)}
            onClose={() => setReviewing(null)}
          />
        )}
      </AnimatePresence>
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