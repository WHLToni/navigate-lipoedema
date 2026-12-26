import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Zap, Sparkles, ListChecks } from "lucide-react";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import TriggerLogger from "@/components/habits/TriggerLogger";
import TodayProgress from "@/components/home/TodayProgress";
import NextStepCard from "@/components/home/NextStepCard";
import TodayChecklist from "@/components/home/TodayChecklist";
import SunlightCard from "@/components/home/SunlightCard";
import WeeklySummary from "@/components/home/WeeklySummary";
import WeeklyCheckInCard from "@/components/home/WeeklyCheckInCard";

const habitName = (habit) => (typeof habit === "string" ? habit : habit.name);

export default function Home() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [symptomLogsToday, setSymptomLogsToday] = useState([]);
  const [regionLogsToday, setRegionLogsToday] = useState([]);
  const [todayCheckIns, setTodayCheckIns] = useState([]);
  const [habitLogs, setHabitLogs] = useState([]);
  const [bodyLogs, setBodyLogs] = useState([]);
  const [checkIns, setCheckIns] = useState([]);
  const [doseEventsToday, setDoseEventsToday] = useState([]);
  const [injectionsToday, setInjectionsToday] = useState([]);
  const [sessionsToday, setSessionsToday] = useState([]);
  const [showTriggers, setShowTriggers] = useState(false);

  const hour = new Date().getHours();
  const isMorning = hour < 14;
  const isEvening = hour >= 17;

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const today = new Date().toISOString().split("T")[0];
    const [profiles, symptomLogs, regionLogs, checkInsToday, habits, recentCheckIns, doseEvents, injections, sessions] =
      await Promise.all([
        base44.entities.UserProfile.filter({}),
        base44.entities.SymptomLog.filter({ log_date: today }),
        base44.entities.BodyRegionLog.list("-log_date", 300),
        base44.entities.DailyCheckIn.filter({ check_in_date: today }),
        base44.entities.HabitLog.list("-log_date", 200),
        base44.entities.DailyCheckIn.list("-check_in_date", 50),
        base44.entities.DoseEvent.filter({ event_date: today }),
        base44.entities.MedicationLog.list("-injection_date", 50),
        base44.entities.TreatmentSession.filter({ session_date: today }),
      ]);

    setProfile(profiles[0] || null);
    setSymptomLogsToday(symptomLogs);
    setRegionLogsToday(regionLogs.filter((l) => l.log_date?.startsWith(today)));
    setTodayCheckIns(checkInsToday);
    setHabitLogs(habits);
    setBodyLogs(regionLogs);
    setCheckIns(recentCheckIns);
    setDoseEventsToday(doseEvents);
    setInjectionsToday(injections.filter((i) => i.injection_date?.startsWith(today)));
    setSessionsToday(sessions);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-muted rounded-full animate-spin" style={{ borderTopColor: "#FB4002" }} />
      </div>
    );
  }

  if (!profile) return <OnboardingWizard onComplete={loadData} />;

  const today = new Date().toISOString().split("T")[0];
  const activeHabits = profile.active_habits || [];
  const habitsLoggedToday = habitLogs.filter((l) => l.log_date?.startsWith(today));
  const habitsDoneCount = activeHabits.filter((h) =>
    habitsLoggedToday.some((l) => l.habit_name === habitName(h))
  ).length;

  const symptomsDone = symptomLogsToday.length > 0 || regionLogsToday.length > 0;
  const triggersDone = todayCheckIns.some(
    (c) => (c.triggers?.length || 0) > 0 || c.trigger_other
  );
  const medsDone =
    sessionsToday.length > 0 || doseEventsToday.length > 0 || injectionsToday.length > 0;
  const habitsDone = activeHabits.length > 0 && habitsDoneCount >= activeHabits.length;

  const morningCheckIn = todayCheckIns.find((c) => c.check_in_type === "morning");

  const tasks = [
    {
      key: "symptoms",
      icon: Activity,
      title: "Symptoms & pain",
      detail: "Symptoms, pain and your body map",
      done: symptomsDone,
      doneLabel: `Logged today${
        regionLogsToday.length > 0
          ? ` · ${regionLogsToday.length} region${regionLogsToday.length === 1 ? "" : "s"}`
          : ""
      }`,
      cta: "Log symptoms & pain",
      action: () => navigate("/body-map"),
    },
    {
      key: "triggers",
      icon: Zap,
      title: "Today's triggers",
      detail: "What you think may have set symptoms off",
      optional: true,
      done: triggersDone,
      doneLabel: "Triggers logged today",
      cta: "Log today's triggers",
      action: () => setShowTriggers(true),
    },
    {
      key: "treatments",
      icon: Sparkles,
      title: "Treatments",
      detail: "Compression, MLD, supplements and what you've done",
      optional: true,
      done: medsDone,
      doneLabel: "Recorded today",
      cta: "Log what you've done",
      action: () => navigate("/treatments"),
    },
    {
      key: "habits",
      icon: ListChecks,
      title: "Habits",
      detail:
        activeHabits.length > 0
          ? `${habitsDoneCount} of ${activeHabits.length} completed today`
          : "Build your daily protocol",
      optional: activeHabits.length > 0,
      done: habitsDone,
      doneLabel:
        activeHabits.length > 0
          ? `All ${activeHabits.length} completed today`
          : "Completed today",
      cta: activeHabits.length > 0 ? "Log habits" : "Set up habits",
      action: () => navigate("/habits"),
    },
  ];

  const doneCount = tasks.filter((t) => t.done).length;
  const nextTask = tasks.find((t) => !t.done) || null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-xl mx-auto px-5 pt-10 pb-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground" style={{ fontFamily: "var(--font-body)" }}>
            {isMorning ? "Good Morning" : isEvening ? "Good Evening" : "Good Afternoon"}
          </p>
          <h1 className="text-4xl mt-0.5" style={{ fontFamily: "var(--font-display)", color: "#0a0a0a", lineHeight: 1.1 }}>
            {profile.display_name}
          </h1>
          <div className="brand-rule" />
          <p className="text-xs text-muted-foreground" style={{ fontFamily: "var(--font-body)" }}>
            {new Date().toLocaleDateString("en-AU", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <TodayProgress done={doneCount} total={tasks.length} />
          <NextStepCard task={nextTask} onAction={(t) => t.action()} />
          <TodayChecklist tasks={tasks} onAction={(t) => t.action()} />
          <WeeklyCheckInCard />
          <SunlightCard existing={morningCheckIn} onSaved={loadData} />
          <WeeklySummary
            habitLogs={habitLogs}
            bodyLogs={bodyLogs}
            checkIns={checkIns}
          />
        </motion.div>
      </div>

      <AnimatePresence>
        {showTriggers && (
          <TriggerLogger
            onClose={() => {
              setShowTriggers(false);
              loadData();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}