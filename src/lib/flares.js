import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

// At least this many rated days are needed before a baseline means anything.
export const MIN_LOGGED_DAYS = 4;
// How far above the personal baseline a score has to sit to count as elevated.
export const ELEVATION_MARGIN = 1.5;
// Consecutive elevated logged days needed to call it a possible flare.
export const MIN_ELEVATED_DAYS = 2;
// Logging is sparse, so gaps up to this many days still count as one run.
export const MAX_GAP_DAYS = 2;
// Records this many days either side of a flare are shown as timing context.
export const CONTEXT_DAYS = 1;

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const shiftDate = (date, offset) => format(addDays(parseISO(date), offset), "yyyy-MM-dd");

/**
 * Infers possible flares from recorded symptom severity.
 * rows: [{ date, severity, fatigue, topSymptoms }] sorted by date.
 * Nothing is stored — this is a read of what the user already logged.
 */
export function detectPossibleFlares(rows = []) {
  const rated = rows.filter((r) => typeof r.severity === "number");
  if (rated.length < MIN_LOGGED_DAYS) {
    return { baseline: null, threshold: null, flares: [] };
  }

  const baseline = median(rated.map((r) => r.severity));
  const threshold = baseline + ELEVATION_MARGIN;
  const flares = [];
  let run = [];

  const closeRun = () => {
    if (run.length >= MIN_ELEVATED_DAYS) {
      const peak = run.reduce((a, b) => (b.severity > a.severity ? b : a), run[0]);
      flares.push({
        id: `${run[0].date}_${run[run.length - 1].date}`,
        start: run[0].date,
        end: run[run.length - 1].date,
        days: run,
        peak,
        average: run.reduce((sum, r) => sum + r.severity, 0) / run.length,
      });
    }
    run = [];
  };

  rated.forEach((row) => {
    if (row.severity < threshold) {
      closeRun();
      return;
    }
    const prev = run[run.length - 1];
    if (prev && differenceInCalendarDays(parseISO(row.date), parseISO(prev.date)) > MAX_GAP_DAYS) {
      closeRun();
    }
    run.push(row);
  });
  closeRun();

  return { baseline, threshold, flares };
}

/** Triggers and treatment changes recorded during a flare, plus one day either side. */
export function collectFlareContext(flare, triggerRecords = [], markers = []) {
  const from = shiftDate(flare.start, -CONTEXT_DAYS);
  const to = shiftDate(flare.end, CONTEXT_DAYS);
  const inWindow = (date) => Boolean(date) && date >= from && date <= to;

  const triggers = [];
  triggerRecords.forEach((record) => {
    if (!inWindow(record.check_in_date)) return;
    [...(record.triggers || [])].forEach((label) =>
      triggers.push({ date: record.check_in_date, label })
    );
    if (record.trigger_other) {
      triggers.push({ date: record.check_in_date, label: record.trigger_other });
    }
  });

  return {
    from,
    to,
    triggers: triggers.sort((a, b) => a.date.localeCompare(b.date)),
    changes: markers
      .filter((m) => inWindow(m.date))
      .sort((a, b) => a.date.localeCompare(b.date)),
  };
}