import { memo, useState } from "react";
import { ChevronDown, Workflow } from "lucide-react";
import { Panel, useText } from "./ui";
import type { Config } from "./model";

type Props = { p: Config; length: number };

function Block({
  x,
  y,
  width,
  title,
  formula,
  color,
}: {
  x: number;
  y: number;
  width: number;
  title: string;
  formula: string;
  color: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`} className={color}>
      <rect
        x={-width / 2}
        y="-26"
        width={width}
        height="52"
        rx="9"
        stroke="currentColor"
        strokeOpacity=".55"
        fill="currentColor"
        fillOpacity=".08"
      />
      <text y="-5" className="block-name">
        {title}
      </text>
      <text y="14" fontSize={formula.length > 15 ? 11.5 : 13}>
        {formula}
      </text>
    </g>
  );
}

// Explicit arrowheads keep the diagram self-contained in exported PNGs.
function Edge({
  path,
  tip,
  color = "muted",
  reference = false,
}: {
  path: string;
  tip: [number, number, number];
  color?: string;
  reference?: boolean;
}) {
  const [x, y, angle] = tip;
  return (
    <g className={color}>
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeDasharray={reference ? "5 4" : undefined}
      />
      <path
        transform={`translate(${x} ${y}) rotate(${angle})`}
        d="M0 0L-8 -4V4Z"
      />
    </g>
  );
}

function Diagram({ p, length, compact }: { compact: boolean } & Props) {
  const { t, fmt, noise } = useText();
  const disturbance = p.fixed ? t("Messreihe", "Fixed record") : noise(p.noise);
  const channel = fmt(p.amplitude) + " · x(n − " + p.delay + ")";
  const filter = fmt(p.gain) + " · x*(" + (length - 1) + " − ℓ)";
  const [sx, sy] = compact ? [313, 70] : [367, 67];
  const [fx, fy] = compact ? [161, 180] : [657, 67];
  const [rx, ry] = compact ? [313, 180] : [474, 67];
  const [zx, zy] = compact ? [60, 270] : [839, 67];
  const name = t("Signalfluss", "Signal flow");
  return (
    <svg
      className={compact ? "flow-compact" : "flow-wide"}
      viewBox={compact ? "0 0 380 309" : "0 0 910 145"}
      role="img"
      aria-label={
        name + " · x(n) → " + channel + " + N(n) → d(n) → h(ℓ) → z(n)"
      }
    >
      <Block
        x={compact ? 60 : 68}
        y={sy}
        width={compact ? 108 : 124}
        title={t("Sender", "Transmitter")}
        formula="x(n)"
        color="violet"
      />
      <Edge
        path={compact ? "M114 70H139" : "M130 67H179"}
        tip={[compact ? 144 : 184, sy, 0]}
        color="violet"
      />
      <Block
        x={compact ? 209 : 254}
        y={sy}
        width={compact ? 130 : 140}
        title={t("Kanal", "Channel")}
        formula={channel}
        color="muted"
      />
      <Edge
        path={`M${compact ? 274 : 324} ${sy}H${sx - 20}`}
        tip={[sx - 15, sy, 0]}
      />
      <text
        x={compact ? 367 : sx}
        y={16}
        textAnchor={compact ? "end" : "middle"}
        className="blue"
      >
        N(n) · {disturbance}
      </text>
      <Edge
        path={`M${sx} 23V${sy - 20}`}
        tip={[sx, sy - 15, 90]}
        color="blue"
      />
      <g className="amber">
        <circle
          cx={sx}
          cy={sy}
          r={15}
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          d={`M${sx - 7} ${sy}h14M${sx} ${sy - 7}v14`}
          stroke="currentColor"
          strokeWidth="2"
        />
      </g>
      <Edge
        path={compact ? "M313 85V149" : "M382 67H411"}
        tip={compact ? [313, 154, 90] : [416, 67, 0]}
        color="amber"
      />
      <Block
        x={rx}
        y={ry}
        width={116}
        title={t("Empfang", "Received")}
        formula="d(n)"
        color="amber"
      />
      <Edge
        path={compact ? "M255 180H243" : "M532 67H565"}
        tip={compact ? [238, 180, 180] : [570, 67, 0]}
        color="amber"
      />
      <Block
        x={fx}
        y={fy}
        width={compact ? 154 : 174}
        title="Matched Filter h(ℓ)"
        formula={filter}
        color="violet"
      />
      <Edge
        path={compact ? "M161 206V270H119" : "M744 67H779"}
        tip={compact ? [114, 270, 180] : [784, 67, 0]}
        color="mint"
      />
      <Block
        x={zx}
        y={zy}
        width={compact ? 108 : 110}
        title={t("Ausgang", "Output")}
        formula="z(n)"
        color="mint"
      />
      <Edge
        reference
        path={compact ? "M60 96V124H161V149" : "M68 93V117H657V98"}
        tip={compact ? [161, 154, 90] : [657, 93, -90]}
        color="violet"
      />
      <text className="violet" x={compact ? 166 : 360} y={compact ? 117 : 136}>
        {t("Bekannte Vorlage x(n)", "Known template x(n)")}
      </text>
      <text x={compact ? 267 : 812} y={compact ? 275 : 120} className="mint">
        z(n) = (h ∗ d)(n)
      </text>
    </svg>
  );
}

export const SignalFlow = memo(function SignalFlow({ p, length }: Props) {
  const { t, code } = useText();
  const [open, setOpen] = useState(true);
  const toggle = open
    ? t("Signalfluss einklappen", "Collapse signal flow")
    : t("Signalfluss ausklappen", "Expand signal flow");
  return (
    <Panel
      className="signal-flow"
      icon={<Workflow />}
      title={t("Signalfluss", "Signal flow")}
      tools={
        <>
          <small>
            {code(p.code)} · M = {length}
          </small>
          <button
            className="omit"
            title={toggle}
            aria-label={toggle}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <ChevronDown />
          </button>
        </>
      }
    >
      {open && (
        <>
          <Diagram p={p} length={length} compact={false} />
          <Diagram p={p} length={length} compact />
        </>
      )}
    </Panel>
  );
});
