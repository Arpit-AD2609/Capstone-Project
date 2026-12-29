// Generic responsive grouped bar chart — zero domain knowledge, mirrors
// LineChart / DonutChart's "callers supply data, this only draws it" contract.
export interface BarChartSeries {
  name: string;
  colorVar: string; // e.g. "--brand"
  values: (number | null)[];
}

const VIEW_WIDTH = 600;
const VIEW_HEIGHT = 240;
const PADDING_X = 28;
const PADDING_TOP = 24;
const PADDING_BOTTOM = 28;

export function BarChart({
  labels,
  series,
  min = 0,
  max = 10,
  valueDecimals = 2,
  svgClassName = "w-full",
}: {
  labels: string[];
  series: BarChartSeries[];
  min?: number;
  max?: number;
  valueDecimals?: number;
  // Constrain the rendered size — e.g. "w-full max-h-52" for a compact card.
  svgClassName?: string;
}) {
  const usableWidth = VIEW_WIDTH - PADDING_X * 2;
  const usableHeight = VIEW_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const groupWidth = labels.length > 0 ? usableWidth / labels.length : usableWidth;
  const barGap = 4;
  const groupInnerPad = groupWidth * 0.16;
  const barWidth =
    series.length > 0
      ? Math.max((groupWidth - groupInnerPad * 2 - barGap * (series.length - 1)) / series.length, 2)
      : 0;

  const yFor = (v: number) => PADDING_TOP + usableHeight - ((v - min) / (max - min)) * usableHeight;
  const baselineY = yFor(min);

  return (
    <div className="w-full">
      <ul className="mb-3 flex flex-wrap gap-4 text-xs text-muted">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: `hsl(var(${s.colorVar}))` }}
              aria-hidden="true"
            />
            {s.name}
          </li>
        ))}
      </ul>
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className={svgClassName}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${series.map((s) => s.name).join(" and ")} across ${labels.join(", ")}`}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={PADDING_X}
            x2={VIEW_WIDTH - PADDING_X}
            y1={PADDING_TOP + t * usableHeight}
            y2={PADDING_TOP + t * usableHeight}
            stroke="hsl(var(--border))"
            strokeWidth={1}
          />
        ))}
        {labels.map((label, groupIndex) => {
          const groupStart = PADDING_X + groupIndex * groupWidth;
          const groupCenter = groupStart + groupWidth / 2;
          return (
            <g key={label}>
              {series.map((s, seriesIndex) => {
                const v = s.values[groupIndex];
                if (v == null) return null;
                const x = groupStart + groupInnerPad + seriesIndex * (barWidth + barGap);
                const y = yFor(v);
                const h = Math.max(baselineY - y, 0);
                return (
                  <g key={s.name}>
                    <rect x={x} y={y} width={barWidth} height={h} rx={2} fill={`hsl(var(${s.colorVar}))`}>
                      <title>{`${label} · ${s.name}: ${v.toFixed(valueDecimals)}`}</title>
                    </rect>
                    <text
                      x={x + barWidth / 2}
                      y={y - 4}
                      textAnchor="middle"
                      className="fill-muted"
                      style={{ fontSize: "10px" }}
                    >
                      {v.toFixed(valueDecimals)}
                    </text>
                  </g>
                );
              })}
              <text
                x={groupCenter}
                y={VIEW_HEIGHT - 8}
                textAnchor="middle"
                className="fill-muted"
                style={{ fontSize: "11px" }}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
