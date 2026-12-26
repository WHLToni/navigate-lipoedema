import { differenceInCalendarDays, parseISO, isValid } from "date-fns";

export const CYCLE_PHASES = ["Menses", "Follicular", "Ovulation", "Luteal"];

export const PHASE_COLORS = {
  Menses: "#FB4002",
  Follicular: "#0202FB",
  Ovulation: "#16a34a",
  Luteal: "#9333ea",
};

export function dateKey(value) {
  if (!value) return null;
  return String(value).slice(0, 10);
}

export function phaseForCycleDay(day) {
  if (!day || day < 1) return null;
  if (day <= 5) return "Menses";
  if (day <= 11) return "Follicular";
  if (day <= 16) return "Ovulation";
  return "Luteal";
}

export function estimateCycleDay(key, periodStarts = []) {
  const target = parseISO(dateKey(key));
  if (!isValid(target)) return null;

  let last = null;
  periodStarts.forEach((start) => {
    const d = parseISO(dateKey(start));
    if (!isValid(d)) return;
    if (d <= target && (!last || d > last)) last = d;
  });

  if (!last) return null;
  return differenceInCalendarDays(target, last) + 1;
}

/**
 * Manual entries win over estimates for the same date.
 * Returns null when there is no period date and no manual entry.
 */
export function resolveCycle(key, { periodStarts = [], overrideMap = {} } = {}) {
  const date = dateKey(key);
  if (!date) return null;

  const override = overrideMap[date];
  const estimatedDay = estimateCycleDay(date, periodStarts);

  if (override && (override.cycle_day || override.phase)) {
    const day = override.cycle_day || estimatedDay;
    return {
      cycleDay: day || null,
      phase: override.phase || phaseForCycleDay(day),
      source: "manual",
    };
  }

  if (!estimatedDay) return null;
  return { cycleDay: estimatedDay, phase: phaseForCycleDay(estimatedDay), source: "estimate" };
}