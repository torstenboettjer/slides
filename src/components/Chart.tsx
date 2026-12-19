import React from "react";

export type ChartDatum = {
  label: string;
  value: number;
  color?: string;
};

export type ChartProps = {
  type: "bar" | "pie";
  title?: string;
  unit?: string;
  data: ChartDatum[];
};

const PALETTE = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--warn-accent)",
  "#818cf8",
  "#f472b6",
];

export const Chart: React.FC<ChartProps> = ({ type, title, unit = "", data }) => {
  const total = data.reduce((sum, d) => sum + Math.max(d.value, 0), 0) || 1;
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  if (type === "bar") {
    const width = 560;
    const height = 280;
    const padLeft = 140;
    const padRight = 64;
    const barGap = 14;
    const rowH = Math.max(24, (height - 24) / Math.max(data.length, 1) - barGap);

    return (
      <figure className="chart chart--bar">
        {title && <figcaption className="chart__title">{title}</figcaption>}
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title ?? "Bar chart"}>
          {data.map((d, i) => {
            const y = 12 + i * (rowH + barGap);
            const barW = Math.max(2, ((width - padLeft - padRight) * d.value) / maxVal);
            const fill = d.color ?? PALETTE[i % PALETTE.length];
            return (
              <g key={d.label}>
                <text x={padLeft - 12} y={y + rowH * 0.68} textAnchor="end" className="chart__label">
                  {d.label}
                </text>
                <rect x={padLeft} y={y} width={barW} height={rowH} rx={4} fill={fill} />
                <text x={padLeft + barW + 10} y={y + rowH * 0.68} className="chart__value">
                  {d.value}
                  {unit}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  const radius = 96;
  const cx = 120;
  const cy = 120;
  let cumulativeAngle = -Math.PI / 2;

  const slices = data.map((d, i) => {
    const fraction = Math.max(d.value, 0) / total;
    const startAngle = cumulativeAngle;
    const endAngle = startAngle + fraction * Math.PI * 2;
    cumulativeAngle = endAngle;

    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);
    const largeArc = fraction > 0.5 ? 1 : 0;

    const pathData =
      fraction >= 0.999
        ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`
        : `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    return {
      ...d,
      fraction,
      pathData,
      fill: d.color ?? PALETTE[i % PALETTE.length],
    };
  });

  return (
    <figure className="chart chart--pie">
      {title && <figcaption className="chart__title">{title}</figcaption>}
      <div className="chart__pie-layout">
        <svg viewBox="0 0 240 240" className="chart__pie-svg" role="img" aria-label={title ?? "Pie chart"}>
          {slices.map((s) => (
            <path key={s.label} d={s.pathData} fill={s.fill} stroke="var(--bg-surface)" strokeWidth={2} />
          ))}
          <circle cx={cx} cy={cy} r={44} fill="var(--bg-surface)" />
        </svg>
        <ul className="chart__legend">
          {slices.map((s) => (
            <li key={s.label}>
              <span className="chart__swatch" style={{ background: s.fill }} />
              <span>{s.label}</span>
              <strong>
                {Math.round(s.fraction * 100)}% ({s.value}
                {unit})
              </strong>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
};

