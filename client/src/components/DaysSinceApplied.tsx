"use client";

import { useEffect, useState } from "react";

export default function DaysSinceApplied({ date }: { date: string }) {
  const [today, setToday] = useState<number | null>(null);

  useEffect(() => {
    const now = new Date();
    setToday(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  if (today === null || !date) return null;

  const days = (today - Date.parse(date)) / 86_400_000;

  if (!Number.isFinite(days) || days < 0) return null;
  if (days === 0) return <> · Today</>;

  return (
    <>
      {" "}
      · {days} {days === 1 ? "day" : "days"} ago
    </>
  );
}
