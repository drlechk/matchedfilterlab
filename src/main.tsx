import { useEffect, useState, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  BookOpen,
  AudioLines,
  ChartNoAxesColumn,
  Layers,
  SlidersHorizontal,
  RotateCcw,
  Shuffle,
  Download,
  Radio,
  Settings2,
  ChevronDown,
  X,
} from "lucide-react";
import { Frame, Footer, Range, useText, Capture } from "./ui";
import {
  initial,
  preset,
  simulate,
  codes,
  noises,
  type Config,
  type Code,
  type Noise,
  type Result,
} from "./model";
import { Signals, Convolution, Spectra, Comparison } from "./views";
import { Guide } from "./Guide";
import "./lab.css";

function start() {
  const query = new URLSearchParams(location.search),
    code = query.get("code") as Code;
  const p = codes.includes(code) ? preset(code) : { ...initial };
  const seed = Number(query.get("seed"));
  if (query.has("seed") && Number.isInteger(seed) && seed >= 0 && seed < 1e6)
    p.seed = seed;
  const snr = Number(query.get("snr"));
  return !p.fixed &&
    query.has("snr") &&
    Number.isInteger(snr) &&
    snr >= -24 &&
    snr <= 30
    ? { ...p, snr }
    : p;
}
function Settings({
  p,
  update,
  r,
  reset,
}: {
  p: Config;
  update: (patch: Partial<Config>) => void;
  r: Result;
  reset: () => void;
}) {
  const { t, code, noise, fmt } = useText();
  const title = t("Parameter", "Parameters");
  const choose = (c: Code) => {
    if (c === "example" || p.fixed) update(preset(c));
    else update({ code: c, sps: preset(c).sps });
  };
  const [custom, setCustom] = useState(p.custom);
  useEffect(() => {
    setCustom(p.custom);
  }, [p.custom]);
  return (
    <aside className="panel">
      <div className="heading">
        <h2>
          <SlidersHorizontal />
          <span>{title}</span>
        </h2>
        <button
          className="omit"
          title={t("Zurücksetzen", "Reset")}
          aria-label={t("Zurücksetzen", "Reset")}
          onClick={reset}
        >
          <RotateCcw />
        </button>
        <Capture title={title} />
      </div>
      <div className="group">
        <h3>
          <Radio />
          {t("Sender", "Transmitter")}
        </h3>
        <label>
          {t("Signalform", "Waveform")}
          <select
            value={p.code}
            onChange={(e) => choose(e.target.value as Code)}
          >
            {codes.map((c) => (
              <option key={c} value={c}>
                {code(c)}
              </option>
            ))}
          </select>
        </label>
        {p.code === "custom" && (
          <label>
            {t("Chips (+ und −)", "Chips (+ and −)")}
            <input
              type="text"
              maxLength={64}
              value={custom}
              onChange={(e) => {
                const s = e.target.value
                  .replace(/−/g, "-")
                  .replace(/[^+-]/g, "");
                setCustom(s);
                if (s) update({ custom: s });
              }}
              onBlur={() => setCustom(p.custom)}
            />
          </label>
        )}
        {p.fixed ? (
          <>
            <p>
              {t(
                "Feste Messreihe mit acht Werten. Ändere die Verstärkung oder öffne die Faltung.",
                "Fixed record of eight samples. Change the gain or open Convolution.",
              )}
            </p>
            <button
              className="outline"
              onClick={() =>
                update({ fixed: false, noise: "gaussian", snr: 9 })
              }
            >
              {t("Frei simulieren", "Simulate freely")}
            </button>
          </>
        ) : (
          <>
            {p.code === "lfm" ? (
              <Range
                label={t("Bandbreite", "Sweep width")}
                v={p.sweep}
                min={10}
                max={90}
                unit="% fₛ"
                set={(sweep) => update({ sweep })}
              />
            ) : (
              <Range
                label={t("Abtastwerte je Chip", "Samples per chip")}
                v={p.sps}
                min={1}
                max={12}
                set={(sps) => update({ sps })}
              />
            )}
            <Range
              label={t("Abtastrate", "Sample rate") + " fₛ"}
              v={p.fs}
              min={1}
              max={100}
              unit="kHz"
              set={(fs) => update({ fs })}
            />
          </>
        )}
      </div>
      {!p.fixed && (
        <div className="group">
          <h3>
            <AudioLines />
            {t("Kanal", "Channel")}
          </h3>
          <Range
            label={t("Verzögerung", "Delay") + " L"}
            min={0}
            max={240}
            v={p.delay}
            set={(delay) => update({ delay })}
          />
          <Range
            label={t("Echoamplitude", "Echo amplitude") + " A"}
            min={0}
            max={2}
            step={0.05}
            v={p.amplitude}
            set={(amplitude) => update({ amplitude })}
          />
          <label>
            {t("Rauschmodell", "Noise model")}
            <select
              value={p.noise}
              onChange={(e) => update({ noise: e.target.value as Noise })}
            >
              {noises.map((n) => (
                <option value={n} key={n}>
                  {noise(n)}
                </option>
              ))}
            </select>
          </label>
          {p.noise !== "none" && (
            <>
              <Range
                label={t("SNR bei A = 1", "SNR at A = 1")}
                v={p.snr}
                min={-24}
                max={30}
                unit="dB"
                set={(snr) => update({ snr })}
              />
              <button
                className="shuffle"
                onClick={() => update({ seed: (p.seed + 1) % 1000000 })}
              >
                <Shuffle />
                {t("Neues Rauschen", "New noise")}
              </button>
            </>
          )}
        </div>
      )}
      <div className="group">
        <h3>
          <Settings2 />
          {t("Empfänger", "Receiver")}
        </h3>
        <Range
          label={t("Verstärkung", "Gain") + " K"}
          min={0.1}
          max={4}
          step={0.1}
          v={p.gain}
          set={(gain) => update({ gain })}
        />
        <div className="info mono">
          M = {r.M} · Eₓ = {fmt(r.E)}
          <br />
          Tₛ = {fmt(1000 / p.fs, 3)} µs
          {!p.fixed && p.noise !== "none" && (
            <>
              <br />σ = {fmt(r.sigma, 3)} · Seed {p.seed}
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
function save(p: Config, r: Result) {
  const rows = [
    "n,t_ms,x_re,x_im,h_re,h_im,echo_re,echo_im,noise_re,noise_im,d_re,d_im,z_re,z_im,abs_z",
  ];
  r.z.forEach(([a, b], n) =>
    rows.push(
      [
        n,
        n / p.fs,
        ...[r.x, r.h, r.clean, r.noise, r.d].flatMap((x) => x[n] ?? [0, 0]),
        a,
        b,
        Math.hypot(a, b),
      ].join(","),
    ),
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([rows.join("\n")], { type: "text/csv" }),
  );
  link.download = "MatchedFilterLab-" + p.code + "-" + p.seed + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function App() {
  const [p, setP] = useState(start),
    [tab, setTab] = useState(
      location.hash === "#convolution"
        ? 1
        : location.hash === "#comparison"
          ? 3
          : 0,
    );
  const r = useMemo(() => simulate(p), [p]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [mobile, setMobile] = useState(false);
  const tabs = [Activity, Layers, ChartNoAxesColumn, AudioLines];
  const View = [Signals, Convolution, Spectra, Comparison][tab];
  return (
    <Frame
      nav={
        <nav>
          {tabs.map((Icon, i) => (
            <Tab
              key={i}
              Icon={Icon}
              i={i}
              active={i === tab}
              go={() => setTab(i)}
            />
          ))}
        </nav>
      }
      action={<Help open={() => dialog.current?.showModal()} />}
    >
      <main className="wrap lab">
        <div className={"settings " + (mobile ? "show" : "")}>
          <Mobile toggle={() => setMobile(!mobile)} p={p} />
          <Settings
            p={p}
            r={r}
            reset={() => setP(initial)}
            update={(patch) => setP((old) => ({ ...old, ...patch }))}
          />
        </div>
        <div className="stack">
          <Title tab={tab} saveFile={() => save(p, r)} />
          <View
            p={p}
            r={r}
            open={(c) => {
              setP({ ...preset(c), custom: p.custom, sweep: p.sweep });
              setTab(c === "example" ? 1 : 0);
              window.scrollTo(0, 0);
            }}
          />
        </div>
      </main>
      <Footer />
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="book">
          <Close close={() => dialog.current?.close()} />
          <Guide />
        </div>
      </dialog>
    </Frame>
  );
}
function Mobile({ toggle, p }: { toggle: () => void; p: Config }) {
  const { t, code } = useText();
  return (
    <button className="mobile outline" onClick={toggle}>
      <SlidersHorizontal />
      {t("Parameter", "Parameters")} · {code(p.code)}
      <ChevronDown />
    </button>
  );
}
function useTabs() {
  const { t } = useText();
  return [
    t("Signalweg", "Signal path"),
    t("Faltung", "Convolution"),
    t("Spektren", "Spectra"),
    t("Codevergleich", "Code comparison"),
  ];
}
function Tab({
  i,
  Icon,
  go,
  active,
}: {
  i: number;
  Icon: typeof Activity;
  go: () => void;
  active: boolean;
}) {
  return (
    <button aria-pressed={active} onClick={go}>
      <Icon />
      {useTabs()[i]}
    </button>
  );
}
function Help({ open }: { open: () => void }) {
  const { t } = useText(),
    title = t("Theorie", "Theory");
  return (
    <button title={title} aria-label={title} onClick={open}>
      <BookOpen />
      <span>{title}</span>
    </button>
  );
}
function Close({ close }: { close: () => void }) {
  const { t } = useText();
  return (
    <div className="bookHead">
      <h2>
        <BookOpen />
        {t("Theorie und Versuche", "Theory and experiments")}
      </h2>
      <button aria-label={t("Schließen", "Close")} onClick={close}>
        <X />
      </button>
    </div>
  );
}
function Title({ tab, saveFile }: { tab: number; saveFile: () => void }) {
  const { t } = useText();
  return (
    <div className="title">
      <h1>{useTabs()[tab]}</h1>
      <button
        title={t("Signale als CSV speichern", "Save signals as CSV")}
        onClick={saveFile}
      >
        <Download />
        CSV
      </button>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
