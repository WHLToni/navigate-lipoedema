export const EXPERIMENT_DAYS = 30;

const toDate = (dateStr) => new Date(`${dateStr}T00:00:00`);

export function startDate(item, logs, profile) {
  if (item.started_date) return item.started_date;
  const dates = (logs || [])
    .filter((l) => l.habit_name === item.name && l.log_date)
    .map((l) => l.log_date.split("T")[0])
    .sort();
  if (dates.length > 0) return dates[0];
  const fallback = profile?.created_date || new Date().toISOString();
  return fallback.split("T")[0];
}

export function dayOfExperiment(start) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((today - toDate(start)) / 86400000) + 1;
  return Math.max(1, diff);
}

export function isDueForReview(item, logs, profile) {
  if (item.experiment_status === "kept") return false;
  return dayOfExperiment(startDate(item, logs, profile)) > EXPERIMENT_DAYS;
}

const avg = (values) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;

export function buildReview(item, start, logs, symptomLogs, regionLogs) {
  const from = toDate(start);
  const to = new Date(from);
  to.setDate(to.getDate() + EXPERIMENT_DAYS);
  const before = new Date(from);
  before.setDate(before.getDate() - EXPERIMENT_DAYS);

  const within = (value, a, b) => {
    if (!value) return false;
    const d = new Date(value);
    return d >= a && d < b;
  };

  const loggedDays = new Set(
    (logs || [])
      .filter(
        (l) =>
          l.habit_name === item.name &&
          l.status === "completed" &&
          within(l.log_date, from, to)
      )
      .map((l) => l.log_date.split("T")[0])
  );

  const symptoms = (a, b) =>
    avg(
      (symptomLogs || [])
        .filter((s) => within(s.log_date, a, b))
        .flatMap((s) => (s.symptoms || []).map((x) => x.severity))
        .filter((v) => typeof v === "number" && v > 0)
    );

  const pain = (a, b) =>
    avg(
      (regionLogs || [])
        .filter((r) => within(r.log_date, a, b))
        .map((r) => r.pain_score)
        .filter((v) => typeof v === "number")
    );

  return {
    daysLogged: loggedDays.size,
    symptomDuring: symptoms(from, to),
    symptomBefore: symptoms(before, from),
    painDuring: pain(from, to),
    painBefore: pain(before, from),
  };
}