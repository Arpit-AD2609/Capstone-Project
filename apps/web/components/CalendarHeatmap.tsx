"use client";

import { useMemo, useState } from "react";

// Generic day-grid heatmap (GitHub contribution graph shape) — zero domain
// knowledge, per ARCHITECTURE.md's "components/ holds only UI with zero
// domain knowledge." Callers supply {date, value, level}; this just draws it.
export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  value: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const CELL = 11;
const GAP = 3;
const LEVEL_OPACITY = [0, 0.28, 0.5, 0.72, 1] as const;
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function CalendarHeatmap({ days, unitLabel = "contribution" }: { days: HeatmapDay[]; unitLabel?: string }) {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const weeks = useMemo(() => buildWeeks(days), [days]);
  const width = weeks.length * (CELL + GAP);
  const height = 7 * (CELL + GAP);

  if (days.length === 0) {
    return <p className="text-sm text-muted">No contribution data synced yet.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto">
        <svg width={width} height={height + 16} role="img" aria-label="Contribution calendar">
          {weeks.map((week, weekIndex) => {
            const firstOfMonth = week.find((day) => day && day.date.endsWith("-01"));
            return (
              <g key={weekIndex}>
                {firstOfMonth && (
                  <text
                    x={weekIndex * (CELL + GAP)}
                    y={10}
                    className="fill-muted text-[9px]"
                  >
                    {MONTH_LABELS[Number(firstOfMonth.date.slice(5, 7)) - 1]}
                  </text>
                )}
                {week.map((day, dayIndex) => {
                  if (!day) return null;
                  const opacity = LEVEL_OPACITY[day.level];
                  return (
                    <rect
                      key={day.date}
                      x={weekIndex * (CELL + GAP)}
                      y={16 + dayIndex * (CELL + GAP)}
                      width={CELL}
                      height={CELL}
                      rx={2}
                      fill={opacity === 0 ? "hsl(var(--border))" : "hsl(var(--brand))"}
                      fillOpacity={opacity === 0 ? 1 : opacity}
                      onMouseEnter={() => setHovered(day)}
                      onMouseLeave={() => setHovered((current) => (current === day ? null : current))}
                    >
                      <title>
                        {day.value} {unitLabel}
                        {day.value === 1 ? "" : "s"} on {day.date}
                      </title>
                    </rect>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex items-center justify-between text-xs text-muted">
        <span aria-live="polite">
          {hovered ? `${hovered.value} ${unitLabel}${hovered.value === 1 ? "" : "s"} on ${hovered.date}` : " "}
        </span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          {LEVEL_OPACITY.map((opacity, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-sm"
              style={{
                backgroundColor: opacity === 0 ? "hsl(var(--border))" : "hsl(var(--brand))",
                opacity: opacity === 0 ? 1 : opacity,
              }}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function buildWeeks(days: HeatmapDay[]): (HeatmapDay | null)[][] {
  if (days.length === 0) return [];
  const byDate = new Map(days.map((d) => [d.date, d]));
  const first = new Date(days[0].date + "T00:00:00Z");
  const last = new Date(days[days.length - 1].date + "T00:00:00Z");

  const start = new Date(first);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const weeks: (HeatmapDay | null)[][] = [];
  let week: (HeatmapDay | null)[] = [];
  for (let d = new Date(start); d <= last; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    week.push(byDate.get(key) ?? null);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) weeks.push(week);
  return weeks;
}
