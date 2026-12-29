"use client";

import { useMemo } from "react";
import clsx from "clsx";

// Generic month-grid calendar — zero domain knowledge, per ARCHITECTURE.md's
// "components/ holds only UI with zero domain knowledge." Callers supply the
// visible month, a map of marked ISO dates, and selection handlers; this only
// draws the grid.
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

export function MonthCalendar({
  year,
  month,
  markers = {},
  selectedDate,
  todayIso,
  onSelectDate,
  onMonthChange,
}: {
  year: number;
  month: number; // 0-indexed
  markers?: Record<string, number>;
  selectedDate?: string | null;
  todayIso?: string;
  onSelectDate?: (iso: string) => void;
  onMonthChange?: (year: number, month: number) => void;
}) {
  const cells = useMemo(() => {
    const startDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const out: (string | null)[] = [];
    for (let i = 0; i < startDow; i++) out.push(null);
    for (let d = 1; d <= daysInMonth; d++) out.push(toIsoDate(new Date(year, month, d)));
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [year, month]);

  const shiftMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    onMonthChange?.(next.getFullYear(), next.getMonth());
  };

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
          className="rounded-md px-2 py-1 text-muted hover:bg-surface-hover hover:text-foreground"
        >
          &lsaquo;
        </button>
        <p className="text-sm font-semibold text-foreground">
          {MONTH_NAMES[month]} {year}
        </p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label="Next month"
          className="rounded-md px-2 py-1 text-muted hover:bg-surface-hover hover:text-foreground"
        >
          &rsaquo;
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((iso, index) => {
          if (!iso) return <span key={`pad-${index}`} />;
          const dayNumber = Number(iso.slice(8, 10));
          const count = markers[iso] ?? 0;
          const isSelected = iso === selectedDate;
          const isToday = iso === todayIso;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate?.(iso)}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              aria-label={count > 0 ? `${iso}, ${count} interview${count === 1 ? "" : "s"}` : iso}
              className={clsx(
                "relative flex aspect-square flex-col items-center justify-center rounded-md text-sm transition-colors",
                isSelected
                  ? "bg-brand text-brand-foreground"
                  : isToday
                    ? "bg-brand/10 text-brand"
                    : "text-foreground hover:bg-surface-hover",
              )}
            >
              {dayNumber}
              {count > 0 && (
                <span
                  className={clsx(
                    "absolute bottom-1 h-1.5 w-1.5 rounded-full",
                    isSelected ? "bg-brand-foreground" : "bg-brand",
                  )}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
