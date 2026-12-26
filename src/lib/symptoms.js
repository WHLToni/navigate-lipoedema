export const COMMON_SYMPTOMS = [
  "Heaviness in legs",
  "Tissue tenderness",
  "Tightness / pressure",
  "Flushing",
  "Itching",
  "Hives / Rash",
  "Headache",
  "Swelling",
  "Nausea",
  "Abdominal cramping",
  "Heart palpitations",
  "Dizziness",
  "Brain fog",
];

export function averageSeverity(symptoms = []) {
  const rated = symptoms.filter((s) => s && s.severity > 0);
  if (rated.length === 0) return null;
  return rated.reduce((sum, s) => sum + s.severity, 0) / rated.length;
}