import { useId, useLayoutEffect, useRef, useState } from "react";
import { useText } from "./ui";
import { seq } from "./model";

export type Trace = {
  data: number[];
  color: string;
  name: string;
  fill?: boolean;
  dash?: boolean;
  step?: boolean;
};
type Marker = { i: number; label: string; color: string };
type Props = {
  traces: Trace[];
  size?: number;
  markers?: Marker[];
  height?: number;
  from?: number;
  dx?: number;
  unit?: string;
  floor?: number;
  cursor?: number;
  move?: (i: number) => void;
  select?: (i: number) => void;
  shade?: [number, number];
  word?: { label: string; samples: number; values: string[] };
  reveal?: number;
  limit?: number;
};
function nice(x: number) {
  const base = 10 ** Math.floor(Math.log10(x || 1));
  return ([1, 2, 2.5, 5, 10].find((n) => n * base >= x) ?? 10) * base;
}
export function Plot({
  traces,
  size = Math.max(2, ...traces.map((a) => a.data.length)),
  markers = [],
  height: requested = 158,
  from = 0,
  dx = 1,
  unit = "n",
  floor,
  cursor,
  move,
  select,
  shade,
  word,
  reveal,
  limit,
}: Props) {
  const { fmt, t } = useText();
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [width, setWidth] = useState(720);
  const [height, setHeight] = useState(requested);
  const [hover, setHover] = useState(-1);
  useLayoutEffect(() => {
    const node = ref.current!;
    const resize = () => {
      setWidth(Math.max(220, node.clientWidth));
      setHeight(node.clientHeight);
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(node);
    return () => obs.disconnect();
  }, []);
  const left = 48,
    right = width - 36,
    top = markers.length || reveal !== undefined ? 29 : 12,
    bottom = height - 29;
  const X = (i: number) => left + (i * (right - left)) / (size - 1);
  const all = traces.flatMap((s) => s.data);
  const peak = Math.max(0.001, limit ?? Math.max(...all.map(Math.abs)));
  const signed =
    floor === undefined && (limit !== undefined || Math.min(...all) < -1e-8);
  const high =
      floor !== undefined
        ? 0
        : nice(peak / (signed ? 2 : 4)) * (signed ? 2 : 4),
    low = floor ?? (signed ? -high : 0);
  const Y = (v: number) =>
    bottom - ((Math.max(low, v) - low) / (high - low)) * (bottom - top);
  const step = nice(
    ((size - 1) * dx) / Math.max(3, Math.floor((right - left) / 75)),
  );
  const tick =
    unit === "n" || unit === "k" || unit === "ℓ" ? Math.ceil(step) : step;
  const ticks = seq(
    Math.ceil((size * dx) / tick) + 1,
    (i) => (Math.ceil(from / tick) + i) * tick,
  ).filter((x) => x <= from + dx * (size - 1) + 1e-9);
  const index = (cursor ?? hover) < (reveal ?? size) ? (cursor ?? hover) : -1;
  const chipWidth = word ? X(word.samples) - left : 0;
  const aligned =
    word &&
    chipWidth >= Math.max(...word.values.map((v) => v.length)) * 6.6 + 2;
  const formatX = (i: number) => fmt(from + i * dx, 4);
  const set = (i: number) => {
    setHover(i);
    move?.(i);
  };
  const find = (clientX: number) =>
    Math.max(
      0,
      Math.min(
        size - 1,
        Math.round(
          ((clientX - ref.current!.getBoundingClientRect().left - left) /
            (right - left)) *
            (size - 1),
        ),
      ),
    );
  return (
    <>
      {word && (
        <div
          className={"codeword" + (aligned ? " aligned" : "")}
          role="group"
          aria-label={word.label}
          style={
            aligned
              ? { paddingLeft: left, fontSize: chipWidth < 17 ? 11 : 12 }
              : undefined
          }
          onPointerLeave={() => set(-1)}
        >
          {word.values.map((value, i) => (
            <span
              key={i}
              style={aligned ? { width: chipWidth } : undefined}
              className={value.startsWith("−") ? "mint" : "violet"}
              data-active={Math.floor(index / word.samples) === i}
              onPointerEnter={() => set(i * word.samples)}
              title={"Chip " + (i + 1) + " · " + value}
            >
              {value}
            </span>
          ))}
        </div>
      )}
      <div
        ref={ref}
        className="plot"
        style={{ position: "relative", height: requested }}
      >
        <svg
          width="100%"
          height={height}
          viewBox={"0 0 " + width + " " + height}
          role="img"
          aria-label={traces.map((a) => a.name).join(" · ")}
          onPointerMove={(e) => set(find(e.clientX))}
          onPointerLeave={() => set(-1)}
          onClick={(e) => select?.(find(e.clientX))}
          style={{
            display: "block",
            cursor: "crosshair",
            font: "11px Mono, monospace",
            color: "var(--muted)",
          }}
        >
          {shade && (
            <rect
              x={X(shade[0])}
              y={top}
              width={X(shade[1]) - X(shade[0])}
              height={bottom - top}
              fill="var(--accent)"
              opacity=".09"
            />
          )}
          {ticks.map((v) => (
            <g key={v} transform={"translate(" + X((v - from) / dx) + " 0)"}>
              <path d={"M0 " + top + "V" + bottom} stroke="var(--grid)" />
              <text y={bottom + 18} textAnchor="middle" fill="currentColor">
                {fmt(v, 4)}
              </text>
            </g>
          ))}
          {seq(5, (i) => low + ((high - low) * i) / 4).map((v) => (
            <g key={v} transform={"translate(0 " + Y(v) + ")"}>
              <path
                d={"M" + left + " 0H" + right}
                stroke={v === 0 ? "var(--track)" : "var(--grid)"}
              />
              <text x={left - 9} y={4} textAnchor="end" fill="currentColor">
                {fmt(v, 3)}
              </text>
            </g>
          ))}
          <text
            x={width - 2}
            y={bottom + 18}
            textAnchor="end"
            fill="currentColor"
          >
            {unit}
          </text>
          {aligned &&
            word.values
              .slice(1)
              .map((_, i) => (
                <path
                  key={i}
                  d={"M" + X((i + 1) * word.samples) + " " + top + "V" + bottom}
                  stroke="var(--accent)"
                  strokeOpacity=".32"
                  strokeDasharray="2 3"
                />
              ))}
          {traces.map(({ data: full, color, fill, dash, step }, k) => {
            // Keep the full time and amplitude axes fixed as playback advances.
            const data = reveal === undefined ? full : full.slice(0, reveal);
            if (!data.length) return null;
            const path = data
              .map(
                (v, i) =>
                  (i === 0 ? "M" : step ? "H" : "L") +
                  X(i).toFixed(2) +
                  (step && i ? "V" : " ") +
                  Y(v).toFixed(2),
              )
              .join("");
            const paint = "var(--" + color + ")";
            return (
              <g key={k} data-samples={data.length}>
                {fill && (
                  <>
                    <defs>
                      <linearGradient id={id + k} x1="0" x2="0" y1="0" y2="1">
                        <stop stopColor={paint} stopOpacity=".36" />
                        <stop offset="1" stopColor={paint} stopOpacity=".04" />
                      </linearGradient>
                    </defs>
                    <path
                      d={path + "V" + Y(0) + "H" + left + "Z"}
                      fill={"url(#" + id + k + ")"}
                    />
                  </>
                )}
                <path
                  d={path}
                  fill="none"
                  stroke={paint}
                  strokeWidth={dash ? 1.5 : color === "amber" ? 1.55 : 2}
                  strokeLinejoin="round"
                  strokeDasharray={dash ? "5 4" : undefined}
                />
                {size <= 34 &&
                  data.map((v, i) => (
                    <circle key={i} cx={X(i)} cy={Y(v)} r="3" fill={paint} />
                  ))}
              </g>
            );
          })}
          {markers.map(({ i, label, color }, k) => {
            const paint = "var(--" + color + ")",
              w = label.length * 6.7 + 14,
              pos = Math.min(right - w / 2, Math.max(left + w / 2, X(i)));
            return (
              <g key={k}>
                <path
                  stroke={paint}
                  opacity=".82"
                  strokeDasharray="4 4"
                  d={"M" + X(i) + " 23V" + bottom}
                />
                <rect
                  x={pos - w / 2}
                  y={1}
                  width={w}
                  height="20"
                  rx={5}
                  fill={paint}
                  opacity=".14"
                />
                <text x={pos} y={15} textAnchor="middle" fill={paint}>
                  {label}
                </text>
                {traces[0].data[i] !== undefined && (
                  <circle
                    cx={X(i)}
                    cy={Y(traces[0].data[i])}
                    r={4}
                    fill={paint}
                    stroke="var(--panel)"
                    strokeWidth={1.5}
                  />
                )}
              </g>
            );
          })}
          {index >= 0 && index < size && (
            <path
              className="omit"
              d={"M" + X(index) + " " + top + "V" + bottom}
              stroke="var(--muted)"
              strokeDasharray="3 3"
            />
          )}
        </svg>
        {index >= 0 && index < size && (
          <div
            className="tooltip omit"
            style={{
              position: "absolute",
              top: 10,
              ...(index < size / 2
                ? { left: X(index) + 8 }
                : { right: width - X(index) + 8 }),
              background: "var(--well)",
              border: "1px solid var(--line)",
              borderRadius: 7,
              padding: "6px 9px",
              font: "11px/1.6 Mono",
              pointerEvents: "none",
              zIndex: 3,
            }}
          >
            {unit === "n" ? t("Index", "Index") : unit} {formatX(index)}
            {traces.map((a, i) => (
              <div className={a.color} key={i}>
                {a.name} {fmt(a.data[index] ?? 0, 3)}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
