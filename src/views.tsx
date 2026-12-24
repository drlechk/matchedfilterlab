import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  Radio,
  RotateCcw,
  AudioLines,
  Activity,
  ScanLine,
  Layers,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Crosshair,
  ChartNoAxesColumn,
  ArrowUpRight,
  Equal,
  Table2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  zero,
  abs,
  add,
  mul,
  seq,
  signal,
  autocorrelation,
  spectrum,
  type Code,
  type Config,
  type Result,
  type C,
} from "./model";
import { Capture, Range, Toggle, Panel, useText } from "./ui";
import { SignalFlow } from "./SignalFlow";
import { Plot, type Trace } from "./Plot";
type Props = { p: Config; r: Result; open: (c: Code) => void };
function trace(
  x: C[],
  name: string,
  color: string,
  mode: "re" | "im" | "abs" = "re",
): Trace {
  return {
    name,
    color,
    data: x.map((v) => (mode === "abs" ? abs(v) : v[mode === "re" ? 0 : 1])),
  };
}
function Legend({ lines }: { lines: Trace[] }) {
  return (
    <div className="legend">
      {lines.map((a) => (
        <span className={a.color} key={a.name}>
          <i style={{ borderTopStyle: a.dash ? "dashed" : "solid" }} />
          {a.name}
        </span>
      ))}
    </div>
  );
}
function Metrics({ p, r }: { p: Config; r: Result }) {
  const { t, fmt } = useText();
  const title = t("Messwerte", "Measurements");
  const stats = [
    [t("Ankunft", "Arrival") + " L", p.delay, fmt(p.delay / p.fs) + " ms"],
    [t("Sollpeak", "Expected peak") + " n₀", r.expected, "L + " + (r.M - 1)],
    [t("Peak", "Peak") + " |z|", fmt(abs(r.z[r.peak])), "n = " + r.peak],
    [
      t("Schätzung", "Estimate") + " L̂",
      r.estimate,
      fmt(r.estimate / p.fs) + " ms",
    ],
    [
      t("Ausgangs-SNR", "Output SNR"),
      r.outSNR === null ? "—" : fmt(r.outSNR, 1) + " dB",
      t("theoretisch", "theoretical"),
    ],
  ];
  return (
    <section aria-label={title} className="panel stats">
      {stats.map(([name, v, sub], i) => (
        <div key={i}>
          <label>{name}</label>
          <b
            className={
              i === 3 ? (r.estimate === p.delay ? "mint" : "amber") : ""
            }
          >
            {v}
          </b>
          <small>{sub}</small>
        </div>
      ))}
      <Capture title={title} />
    </section>
  );
}
function useWord(p: Config, r: Result) {
  const { t, fmt } = useText();
  const [showWord, setShowWord] = useState(true);
  const wordLabel = r.iq ? t("Phasen", "Phases") : t("Codewort", "Codeword");
  const word =
    showWord && p.code !== "lfm"
      ? {
          label: wordLabel,
          samples: p.sps,
          values: seq(r.M / p.sps, (i) => {
            const [re, im] = r.x[i * p.sps];
            if (!r.iq) return (re < 0 ? "−" : "+") + Math.abs(re);
            const degrees =
              Math.round((Math.atan2(im, re) * 1800) / Math.PI) / 10;
            return fmt((degrees + 360) % 360, 1) + "°";
          }),
        }
      : undefined;
  return { wordLabel, word, showWord, setShowWord };
}
function transmitted(r: Result) {
  const tx = [
    { ...trace([...r.x, zero], r.iq ? "Re x" : "x(n)", "violet"), step: !r.iq },
  ];
  if (r.iq)
    tx.push({ ...trace([...r.x, zero], "Im x", "blue", "im"), step: false });
  return tx;
}
function received(r: Result) {
  const rx: Trace[] = [trace(r.d, r.iq ? "Re d" : "d(n)", "amber")];
  if (r.iq) rx.push(trace(r.d, "Im d", "blue", "im"));
  return rx;
}
function cleanEcho(r: Result): Trace {
  return {
    ...trace(r.clean, r.iq ? "A Re x(n−L)" : "A x(n−L)", "violet"),
    dash: true,
    step: !r.iq,
  };
}
export function Signals({ p, r }: { p: Config; r: Result }) {
  const { t, fmt } = useText();
  const [env, setEnv] = useState(true),
    [show, setShow] = useState(true),
    [n, setN] = useState(false),
    [cursor, move] = useState(-1),
    [time, setTime] = useState(false);
  const [focus, setFocus] = useState(false),
    [magnitudes, setMagnitudes] = useState(false);
  const { word, wordLabel, showWord, setShowWord } = useWord(p, r);
  const dx = time ? 1 / p.fs : 1;
  function axis(
    lines: Trace[],
    start: number,
    count: number,
    marker: number,
    label: string,
    color: string,
  ) {
    const offset = focus ? Math.max(0, start) : 0;
    const size = focus
      ? Math.max(2, Math.min(count, r.z.length - offset))
      : r.z.length;
    return {
      cursor: cursor - offset,
      move: (i: number) => move(i < 0 ? -1 : i + offset),
      size,
      unit: time ? "ms" : "n",
      dx,
      from: offset * dx,
      traces: lines.map((a) => ({
        ...a,
        data: a.data.slice(offset, offset + size),
      })),
      markers: [{ i: marker - offset, label: label + coord(marker), color }],
    };
  }
  const coord = (i: number) => (time ? fmt(i / p.fs, 3) + " ms" : i);
  const tx = transmitted(r);
  if (magnitudes)
    tx.push({ ...trace([...r.x, zero], "|x|", "mint", "abs"), step: true });
  const rx = received(r);
  if (magnitudes) rx.push(trace(r.d, "|d|", "mint", "abs"));
  if (n)
    rx.push(
      trace(r.noise, r.iq ? "Re N" : "N(n)", magnitudes ? "muted" : "mint"),
    );
  if (show) rx.push(cleanEcho(r));
  const zoomLabel = focus
    ? t("Gesamtansicht", "Full view")
    : t("Signale vergrößern", "Zoom to signals");
  const pad = Math.max(2, Math.ceil(r.M * 0.1)),
    half = Math.min(32, Math.max(5, p.sps * 4));
  const out: Trace[] = [
    {
      ...trace(
        r.z,
        env ? "|z(n)|" : r.iq ? "Re z" : "z(n)",
        "mint",
        env ? "abs" : "re",
      ),
      fill: env,
    },
  ];
  if (!env && r.iq) out.push(trace(r.z, "Im z", "blue", "im"));
  if (show)
    out.push({
      ...trace(
        r.ideal,
        env ? "|y(n)|" : r.iq ? "Re y" : "y(n)",
        "violet",
        env ? "abs" : "re",
      ),
      dash: true,
    });
  return (
    <>
      <SignalFlow p={p} length={r.M} />
      <Metrics p={p} r={r} />
      <div className="signal-status" role="status">
        <span aria-hidden={p.amplitude !== 0}>
          {t(
            "Kein Echo. Der größte Betrag allein beweist keinen Empfang.",
            "No echo. The largest magnitude alone does not establish detection.",
          )}
        </span>
        <span aria-hidden={p.amplitude === 0 || r.estimate === p.delay}>
          {t(
            "Das Maximum liegt neben dem Sollpeak. Schätzfehler",
            "The maximum misses the expected peak. Estimation error",
          )}{" "}
          <span className="delta">ΔL = {r.estimate - p.delay}</span>
        </span>
        <span
          className="muted"
          aria-hidden={p.amplitude === 0 || r.estimate !== p.delay}
        >
          {t("Maximum am Sollpeak", "Maximum at the expected peak")} · ΔL = 0
        </span>
      </div>
      <Panel
        className="transmitter"
        title={t("Sendesignal", "Transmitted signal")}
        icon={<Radio />}
        tools={
          <>
            <Legend lines={tx} />
            {p.code !== "lfm" && (
              <Toggle label={wordLabel} on={showWord} set={setShowWord} />
            )}
            <button
              className="zoom omit"
              aria-pressed={focus}
              title={zoomLabel}
              aria-label={zoomLabel}
              onClick={() => setFocus(!focus)}
            >
              {focus ? <ZoomOut /> : <ZoomIn />}
            </button>
            <Toggle label="ms" on={time} set={setTime} />
          </>
        }
      >
        <Plot
          {...axis(tx, 0, r.M + pad, r.M - 1, "n₁ = ", "violet")}
          word={word}
          height={150}
        />
      </Panel>
      <Panel
        title={t("Empfangssignal", "Received signal")}
        color="amber"
        icon={<AudioLines />}
        tools={
          <>
            <Legend lines={rx} />
            <Toggle label={t("Rauschen", "Noise")} on={n} set={setN} />
          </>
        }
      >
        <Plot
          {...axis(rx, p.delay - pad, r.M + 2 * pad, p.delay, "L = ", "amber")}
          height={175}
        />
      </Panel>
      <Panel
        title={t("Filterausgang", "Filter output")}
        color="mint"
        icon={<Activity />}
        tools={
          <>
            <Legend lines={out} />
            <Toggle label={t("Hüllkurve", "Envelope")} on={env} set={setEnv} />
          </>
        }
      >
        <Plot
          {...axis(out, r.peak - half, half * 2 + 1, r.peak, "Peak · ", "mint")}
          height={195}
        />
      </Panel>
      <div className="row note">
        <Toggle
          label={t("Ungestörte Referenzen", "Clean references")}
          on={show}
          set={setShow}
        />
        <Toggle label="|x| · |d|" on={magnitudes} set={setMagnitudes} />
        <span>
          {t("Suchfenster", "Search interval")} {r.M - 1} ≤ n ≤ {r.d.length - 1}
        </span>
      </div>
    </>
  );
}
function ConvolutionInputs({
  p,
  r,
  windowRange,
}: {
  p: Config;
  r: Result;
  windowRange?: [number, number];
}) {
  const { t, fmt } = useText();
  const { wordLabel, word, showWord, setShowWord } = useWord(p, r);
  const [cursor, move] = useState(-1);
  const tx = transmitted(r),
    rx = [...received(r), cleanEcho(r)];
  const axis = { size: r.d.length, cursor, move };
  const h = [trace(r.h, r.iq ? "Re h" : "h(ℓ)", "violet")];
  if (r.iq) h.push(trace(r.h, "Im h", "blue", "im"));
  return (
    <>
      <Panel
        className="conv-tx transmitter"
        title={t("Sendesignal", "Transmitted signal")}
        icon={<Radio />}
        tools={
          <>
            <Legend lines={tx} />
            {p.code !== "lfm" && (
              <Toggle label={wordLabel} on={showWord} set={setShowWord} />
            )}
          </>
        }
      >
        <Plot {...axis} traces={tx} height={118} word={word} />
      </Panel>
      <Panel
        className="conv-rx"
        title={t("Empfangssignal", "Received signal")}
        icon={<AudioLines />}
        color="amber"
        tools={<Legend lines={rx} />}
      >
        <Plot
          {...axis}
          traces={rx}
          shade={
            windowRange && [
              windowRange[0],
              Math.min(windowRange[1], r.d.length - 1),
            ]
          }
          height={134}
          markers={[{ i: p.delay, label: "L = " + p.delay, color: "amber" }]}
        />
      </Panel>
      <Panel
        className="conv-filter"
        title={t("Impulsantwort", "Impulse response")}
        icon={<Activity />}
        tools={<Legend lines={h} />}
      >
        <Plot height={112} traces={h} unit="ℓ" size={Math.max(2, r.M)} />
        <p className="caption">
          h(ℓ) = {fmt(p.gain)} · x*({r.M - 1} − ℓ)
        </p>
      </Panel>
    </>
  );
}
export function Convolution({ p, r }: Props) {
  const { t, value, fmt } = useText();
  const [pos, setPos] = useState(-1);
  const [playing, play] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = r.z.length - 1;
  const n = Math.min(pos, last);
  const ready = n < 0;
  const finished = n === last;
  const jump = (i: number) => {
    play(false);
    setPos(i);
  };
  useLayoutEffect(() => {
    setPos(-1);
    play(false);
  }, [r]);
  useEffect(() => {
    if (!playing) return;
    if (finished) {
      play(false);
      return;
    }
    const interval = Math.max(32, Math.min(750, 10000 / last)) / speed;
    const timer = setInterval(
      () => setPos((i) => Math.min(last, i + 1)),
      interval,
    );
    return () => clearInterval(timer);
  }, [playing, last, speed, finished, r]);

  const shifted = seq(last + 1, (k) => r.h[n - k] ?? zero);
  const products = shifted.map((a, k) => mul(a, r.d[k] ?? zero));
  const sum = products.reduce(add, zero);
  const lines = [
    trace(r.d, r.iq ? "Re d" : "d(k)", "amber"),
    trace(ready ? [] : shifted, r.iq ? "Re h" : "h(n−k)", "violet"),
  ];
  lines[1].step = !r.iq && r.M > 4;
  const prod = [trace(products, r.iq ? "Re p" : "p(k)", "mint")];
  if (r.iq) prod.push(trace(products, "Im p", "blue", "im"));
  const out = useMemo(
    () => [
      trace(r.z, r.iq ? "Re z" : "z(n)", "mint"),
      ...(r.iq ? [trace(r.z, "Im z", "blue", "im")] : []),
    ],
    [r],
  );
  const maxInput = Math.max(...r.d.map(abs));
  const maxWeight = Math.max(...r.h.map(abs));
  const shade: [number, number] | undefined = ready
    ? undefined
    : [Math.max(0, n - r.M + 1), n];
  const marks = ready
    ? []
    : [{ i: n, label: "z(" + n + ") = " + value(sum), color: "mint" }];
  const seek = ready ? undefined : jump;
  const reset = t("Zum Anfang", "Reset playback");
  const label = playing
    ? "Pause"
    : ready
      ? t("Start", "Play")
      : finished
        ? t("Wiederholen", "Replay")
        : t("Weiter", "Resume");
  return (
    <>
      <SignalFlow p={p} length={r.M} />
      <div className="convolution-grid">
        <ConvolutionInputs p={p} r={r} windowRange={shade} />
        <section className="panel controls">
          <div className="row">
            <button
              className="primary"
              onClick={() => {
                if (ready || finished) setPos(0);
                play(!playing);
              }}
            >
              {playing ? <Pause /> : <Play />}
              {label}
            </button>
            <button
              title={reset}
              aria-label={reset}
              disabled={ready}
              onClick={() => jump(-1)}
            >
              <RotateCcw />
            </button>
            <button
              aria-label="−1"
              disabled={n <= 0}
              onClick={() => jump(n - 1)}
            >
              <SkipBack />
            </button>
            <button
              aria-label="+1"
              disabled={ready || finished}
              onClick={() => jump(n + 1)}
            >
              <SkipForward />
            </button>
            <select
              aria-label={t("Tempo", "Speed")}
              value={speed}
              onChange={(e) => setSpeed(+e.target.value)}
            >
              {[0.25, 0.5, 1, 2, 4].map((v) => (
                <option key={v} value={v}>
                  {fmt(v)}×
                </option>
              ))}
            </select>
            <button disabled={ready} onClick={() => jump(r.expected)}>
              <Crosshair />
              {t("Sollpeak", "Expected peak")}
            </button>
            <button disabled={ready} onClick={() => jump(r.peak)}>
              <ScanLine />
              Peak
            </button>
            <b className="mono mint">
              {ready ? "z(n) = —" : "z(" + n + ") = " + value(sum)}
            </b>
            <Capture title={t("Faltung", "Convolution")} />
          </div>
          <Range
            label={t("Ausgangswerte", "Output samples")}
            min={0}
            max={last + 1}
            unit={"/ " + (last + 1)}
            disabled={ready}
            v={n + 1}
            set={(count) => jump(count - 1)}
          />
        </section>
        <Panel
          className="conv-overlap"
          title={t("Überlagerung", "Overlap")}
          icon={<Layers />}
          tools={<Legend lines={lines} />}
        >
          <Plot
            size={last + 1}
            traces={lines}
            shade={shade}
            select={seek}
            height={138}
            unit="k"
            limit={Math.max(maxInput, maxWeight)}
          />
        </Panel>
        <Panel
          className="conv-products"
          title={t("Punktweise Produkte", "Pointwise products")}
          color="mint"
          icon={<Equal />}
          tools={<Legend lines={prod} />}
        >
          <Plot
            traces={prod}
            reveal={ready ? 0 : undefined}
            limit={maxInput * maxWeight}
            shade={shade}
            select={seek}
            height={125}
            unit="k"
          />
          <p className="caption mono">
            {ready
              ? "p(k) = d(k) · h(n − k)"
              : (p.fixed
                  ? r.h
                      .map((_, i) => value(products[n - i] ?? zero))
                      .map((v, i) =>
                        i && v.startsWith("-") ? "(" + v + ")" : v,
                      )
                      .join(" + ")
                  : "Σ d(k) · h(" + n + " − k)") +
                " = " +
                value(sum)}
          </p>
        </Panel>
        <Panel
          className="convolution-output"
          title={t("Faltungssumme", "Convolution sum")}
          color="mint"
          icon={<Activity />}
          tools={
            <>
              <Legend lines={out} />
              <small>
                {ready
                  ? t("Mit Start beginnt die Faltung", "Press Play to start")
                  : finished
                    ? t("Abgeschlossen", "Complete")
                    : playing
                      ? t("Läuft", "Playing")
                      : t("Pausiert", "Paused")}
              </small>
            </>
          }
        >
          <Plot
            traces={out}
            reveal={n + 1}
            markers={marks}
            select={seek}
            height={155}
          />
        </Panel>
      </div>
      {!ready && (
        <details className="panel">
          <summary>
            {t("Alle Summanden", "All terms")} · n = {n}
          </summary>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>ℓ</th>
                  <th>h(ℓ)</th>
                  <th>d(n−ℓ)</th>
                  <th>h(ℓ) d(n−ℓ)</th>
                </tr>
              </thead>
              <tbody>
                {r.h.map((a, i) => (
                  <tr key={i}>
                    <td>{i}</td>
                    <td>{value(a)}</td>
                    <td>{value(r.d[n - i] ?? zero)}</td>
                    <td>{value(products[n - i] ?? zero)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Capture title={t("Summanden", "Terms")} />
        </details>
      )}
    </>
  );
}
export function Spectra({ p, r }: Props) {
  const { t } = useText();
  const [db, setDb] = useState(true),
    [cursor, move] = useState(-1);
  const N = 2 ** Math.ceil(Math.log2(Math.max(512, r.z.length)));
  const data = useMemo(
    () => [r.x, r.h, r.d, r.noise, r.z].map((x) => spectrum(x, N)),
    [r, N],
  );
  const groups = [[0, 1], [2, 3], [4]];
  return (
    <>
      <div className="row note">
        <span>
          FFT · {N} {t("Punkte", "points")} · Δf ={" "}
          {((p.fs * 1000) / N).toFixed(2)} Hz
        </span>
        <Toggle label={t("Relativ in dB", "Relative dB")} on={db} set={setDb} />
      </div>
      {groups.map((group, i) => {
        const max = Math.max(1e-12, ...group.flatMap((k) => data[k]));
        const lines = group.map((k) => ({
          data: db
            ? data[k].map((a) => Math.max(-80, 20 * Math.log10(a / max)))
            : data[k],
          color: ["violet", "mint", "amber", "blue", "mint"][k],
          name: ["|X|", "|H|", "|D|", "|N|", "|Z|"][k],
          dash: k === 1 || k === 3,
        }));
        return (
          <Panel
            key={i}
            title={
              [
                t("Sender und Filter", "Transmitter and filter"),
                t("Empfang und Rauschen", "Reception and noise"),
                t("Filterausgang", "Filter output"),
              ][i]
            }
            icon={<ChartNoAxesColumn />}
            color={lines[0].color}
            tools={<Legend lines={lines} />}
          >
            <Plot
              traces={lines}
              height={190}
              floor={db ? -80 : undefined}
              from={-p.fs / 2}
              dx={p.fs / N}
              unit="kHz"
              cursor={cursor}
              move={move}
            />
          </Panel>
        );
      })}
      <p className="note">
        {t(
          "Zweiseitige Betragsspektren mit Nullauffüllung. Bei K = 1 decken sich |X| und |H|.",
          "Two-sided magnitude spectra with zero padding. For K = 1, |X| and |H| coincide.",
        )}{" "}
        {db
          ? t(
              "0 dB entspricht dem größten Betrag der jeweiligen Karte.",
              "0 dB is the largest magnitude in each panel.",
            )
          : t("Unnormierte DFT.", "Unscaled DFT.")}
      </p>
    </>
  );
}
export function Comparison({ p, open }: Props) {
  const { t, code, fmt } = useText();
  const rows = useMemo(
    () =>
      [
        ...new Set<Code>([
          p.code,
          "rect",
          "b13",
          "b11",
          "b7",
          "m31",
          "m63",
          "lfm",
          "frank",
          "zc",
        ]),
      ].map((c) => {
        const x = signal({ ...p, code: c, sps: 1 }),
          ac = autocorrelation(x);
        const side = Math.max(0, ...ac.slice(x.length));
        return { c, ac, side, length: x.length };
      }),
    [p.code, p.custom, p.sweep],
  );
  const [symbol, setSymbol] = useState(1),
    [phase, setPhase] = useState(0);
  const data = [0.8, -1.1 * symbol];
  return (
    <>
      <Panel
        title={t("Aperiodische Autokorrelation", "Aperiodic autocorrelation")}
        icon={<Table2 />}
      >
        <p className="caption">
          {t(
            "Je ein Wert pro Chip, rauschfrei und auf die eigene Energie normiert. Ein kleines Nebenmaximum erleichtert die eindeutige Ortung.",
            "One sample per chip, noise-free and normalized by signal energy. A small sidelobe makes timing less ambiguous.",
          )}
        </p>
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>M</th>
                <th>|rₓₓ| / Eₓ</th>
                <th>{t("Nebenmax.", "Sidelobe")}</th>
                <th>PSLR</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, length, ac, side }) => (
                <tr key={c}>
                  <td>
                    <button onClick={() => open(c)}>
                      {code(c)}
                      <ArrowUpRight />
                    </button>
                  </td>
                  <td>{length}</td>
                  <td>
                    <svg
                      viewBox="0 0 240 44"
                      className="mini"
                      preserveAspectRatio="none"
                    >
                      {ac.map((v, i) => (
                        <path
                          key={i}
                          d={
                            "M" +
                            ((i + 0.5) * 240) / ac.length +
                            " 43v" +
                            -v * 42
                          }
                          stroke={
                            i === length - 1 ? "var(--mint)" : "var(--accent)"
                          }
                          strokeWidth={Math.min(5, 210 / ac.length)}
                        />
                      ))}
                    </svg>
                  </td>
                  <td>{fmt(side, 3)}</td>
                  <td>{side ? fmt(20 * Math.log10(side), 1) + " dB" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel
        title={t("Entscheidung mit zwei Filtern", "Two-filter decision")}
        icon={<Layers />}
      >
        <div className="decision">
          <p>
            {t(
              "Separater Versuch mit x₁ = (1, 1) und x₂ = (1, −1). Drehe die Phase der Messung und vergleiche die Gewinner.",
              "Independent example with x₁ = (1, 1) and x₂ = (1, −1). Rotate the phase of the observation and compare the winners.",
            )}
          </p>
          <button className="outline" onClick={() => setSymbol(-symbol)}>
            d = ({fmt(data[0])}, {fmt(data[1])}) · {t("wechseln", "swap")}
          </button>
          <Range
            label={t("Drehung", "Rotation")}
            min={0}
            max={180}
            unit="°"
            v={phase}
            set={setPhase}
          />
          {[1, -1].map((s, i) => {
            const a = data[0] + s * data[1];
            return (
              <div key={s} className="mono">
                Re z{i + 1} = {fmt(Math.cos((phase * Math.PI) / 180) * a)}　 |z
                {i + 1}| = {fmt(Math.abs(a))}
              </div>
            );
          })}
          <p>
            {t("Größter Realteil", "Largest real part")} →{" "}
            {phase === 90
              ? "—"
              : symbol * (phase < 90 ? 1 : -1) > 0
                ? "x₂"
                : "x₁"}
            　 {t("Größter Betrag", "Largest magnitude")} →{" "}
            {symbol > 0 ? "x₂" : "x₁"}
          </p>
        </div>
      </Panel>
    </>
  );
}
