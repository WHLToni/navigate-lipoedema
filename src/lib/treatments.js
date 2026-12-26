export const EXPERIENCE_OPTIONS = ["Better", "No change", "Worse", "Not sure"];

export const EXPERIENCE_STYLES = {
  Better: { color: "#003300", background: "#CCFFCC" },
  "No change": { color: "#555", background: "hsl(var(--muted))" },
  Worse: { color: "#FB4002", background: "#FFE5E6" },
  "Not sure": { color: "#0202FB", background: "#EEF0FF" },
};

export function weekStartKey(date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toISOString().split("T")[0];
}

export const todayKey = () => new Date().toISOString().split("T")[0];