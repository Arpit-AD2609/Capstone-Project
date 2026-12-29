"use client";

// Generic multi-segment ring chart — zero domain knowledge, per
// ARCHITECTURE.md's "components/ holds only UI with zero domain knowledge."
// Callers (features/dashboard) supply labeled segments; this just draws them.
export interface DonutSegment {
  label: string;
  value: number;
  colorVar: string; // e.g. "--success"
}

export function DonutChart({
  segments,
  total,
  centerValue,
  centerLabel,
  size = 168,
  strokeWidth = 14,
}: {
  segments: DonutSegment[];
  total: number;
  centerValue: string;
  centerLabel: string;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapPx = 3;

  let offset = 0;
  const arcs = segments.map((segment) => {
    const fraction = total > 0 ? segment.value / total : 0;
    const rawLength = fraction * circumference;
    const length = Math.max(rawLength - gapPx, 0);
    const arc = { ...segment, length, offset };
    offset += rawLength;
    return arc;
  });

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth={strokeWidth}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={`hsl(var(${arc.colorVar}))`}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${arc.length} ${circumference - arc.length}`}
              strokeDashoffset={-arc.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold text-foreground">{centerValue}</span>
          <span className="text-xs text-muted">{centerLabel}</span>
        </div>
      </div>
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-1.5 text-muted">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: `hsl(var(${segment.colorVar}))` }}
              aria-hidden="true"
            />
            <span className="text-foreground">{segment.label}</span>
            <span>{segment.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
