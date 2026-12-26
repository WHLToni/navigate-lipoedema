import { useState, useEffect, useMemo, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { resolveCycle, dateKey } from "@/lib/cycle";

export default function useCycleData() {
  const [periods, setPeriods] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [cycleLogs, dayEntries] = await Promise.all([
      base44.entities.CycleLog.list("-period_start", 100),
      base44.entities.CycleDayEntry.list("-entry_date", 400),
    ]);
    setPeriods(cycleLogs);
    setOverrides(dayEntries);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const periodStarts = useMemo(
    () => periods.map((p) => dateKey(p.period_start)).filter(Boolean).sort(),
    [periods]
  );

  const overrideMap = useMemo(() => {
    const map = {};
    overrides.forEach((entry) => {
      const key = dateKey(entry.entry_date);
      if (key) map[key] = entry;
    });
    return map;
  }, [overrides]);

  const forDate = useCallback(
    (date) => resolveCycle(date, { periodStarts, overrideMap }),
    [periodStarts, overrideMap]
  );

  return { periods, overrides, periodStarts, overrideMap, forDate, loading, reload };
}