import { useEffect, useRef, useState } from "react";

interface Entry {
  date: string;
  amount: number;
}

function isEntry(value: unknown): value is Entry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<Entry>;
  return typeof entry.date === "string" &&
    typeof entry.amount === "number" &&
    Number.isFinite(entry.amount);
}

function readEntries(key: string) {
  try {
    const saved = localStorage.getItem(key);
    const data: unknown = saved === null ? [] : JSON.parse(saved);
    return {
      entries: Array.isArray(data) ? data.filter(isEntry) : [],
      failed: !Array.isArray(data),
    };
  } catch {
    return { entries: [], failed: true };
  }
}

export function useLocalEntries(key: string, date: string) {
  const [initial] = useState(() => readEntries(key));
  const [allEntries, setEntries] = useState(initial.entries);
  const [storageFailed, setStorageFailed] = useState(initial.failed);
  const savedEntries = useRef(initial.entries);

  useEffect(() => {
    if (savedEntries.current === allEntries) return;

    try {
      localStorage.setItem(key, JSON.stringify(allEntries));
      savedEntries.current = allEntries;
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [allEntries, key]);

  const entries = allEntries
    .map((entry, index) => ({ ...entry, index }))
    .filter((entry) => entry.date === date);

  const addEntry = (amount: number) => {
    if (!date || !Number.isFinite(amount) || amount <= 0) return;
    setEntries((previous) => [...previous, { date, amount }]);
  };

  const deleteEntry = (index: number) => {
    setEntries((previous) => previous.filter((_, entryIndex) => entryIndex !== index));
  };

  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);

  const totalForDate = (reportDate: string) =>
    allEntries.reduce((sum, entry) => entry.date === reportDate ? sum + entry.amount : sum, 0);

  return { entries, addEntry, deleteEntry, total, totalForDate, storageFailed };
}
