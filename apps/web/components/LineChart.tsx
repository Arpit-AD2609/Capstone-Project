// Generic responsive multi-series line chart — zero domain knowledge,
// mirrors DonutChart's "callers supply data, this only draws it" contract.
export interface LineChartSeries {
  name: string;
  colorVar: string; // e.g. "--brand"
  values: (number | null)[];
}

const VIEW_WIDTH = 600;
const VIEW_HEIGHT = 220;
const PADDING_X = 24;
const PADDING_Y = 16;

export function LineChart({
  labels,
  series,
  min = 0,
  max = 10,
}: {
  labels: string[];
  series: LineChartSeries[];
  min?: number;
  max?: number;
}) {
  const usableWidth = VIEW_WIDTH - PADDING_X * 2;
  const usableHeight = VIEW_HEIGHT - PADDING_Y * 2;
  const xFor = (i: number) =>
    labels.length > 1 ? PADDING_X + (i / (labels.length - 1)) * usableWidth : VIEW_WIDTH / 2;
  const yFor = (v: number) => PADDING_Y + usableHeight - ((v - min) / (max - min)) * usableHeight;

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
        className="w-full"
        role="img"
        aria-label={`${series.map((s) => s.name).join(" and ")} across ${labels.join(", ")}`}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={PADDING_X}
            x2={VIEW_WIDTH - PADDING_X}
            y1={PADDING_Y + t * usableHeight}
            y2={PADDING_Y + t * usableHeight}
            stroke="hsl(var(--border))"
            strokeWidth={1}
          />
        ))}
        {series.map((s) => {
          const points = s.values
            .map((v, i) => (v == null ? null : `${xFor(i)},${yFor(v)}`))
            .filter((p): p is string => p !== null)
            .join(" ");
          if (!points) return null;
          return (
            <polyline
              key={s.name}
              points={points}
              fill="none"
              stroke={`hsl(var(${s.colorVar}))`}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
        {series.map((s) =>
          s.values.map((v, i) =>
            v == null ? null : (
              <circle key={`${s.name}-${i}`} cx={xFor(i)} cy={yFor(v)} r={4} fill={`hsl(var(${s.colorVar}))`}>
                <title>{`${labels[i]} · ${s.name}: ${v.toFixed(2)}`}</title>
              </circle>
            ),
          ),
        )}
      </svg>
      <div
        className="mt-1 flex text-[10px] text-muted"
        style={{ paddingLeft: `${(PADDING_X / VIEW_WIDTH) * 100}%`, paddingRight: `${(PADDING_X / VIEW_WIDTH) * 100}%` }}
      >
        {labels.map((label) => (
          <span key={label} className="flex-1 text-center">
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
