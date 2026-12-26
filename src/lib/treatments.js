export const SUGGESTED_TREATMENTS = [
  { name: "Compression garments", category: "Compression" },
  { name: "Compression bandaging", category: "Compression" },
  { name: "Pneumatic compression pump", category: "Compression" },
  { name: "Manual lymphatic drainage (MLD)", category: "Manual therapy" },
  { name: "Lymphatic taping", category: "Manual therapy" },
  { name: "Dry brushing", category: "Self-care" },
  { name: "Movement / swimming", category: "Self-care" },
  { name: "Anti-inflammatory diet", category: "Self-care" },
  { name: "Elevation / rest", category: "Self-care" },
  { name: "Ultrasound cavitation", category: "Clinic treatment" },
  { name: "Shockwave therapy", category: "Clinic treatment" },
  { name: "Supplements", category: "Supplements" },
];

export const TREATMENT_CATEGORIES = [
  "Compression",
  "Manual therapy",
  "Self-care",
  "Clinic treatment",
  "Supplements",
];

export const FREQUENCY_OPTIONS = [
  "Daily",
  "Several times a week",
  "Weekly",
  "Fortnightly",
  "Monthly",
  "As needed",
];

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