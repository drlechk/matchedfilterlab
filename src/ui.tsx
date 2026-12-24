import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import {
  Moon,
  Sun,
  Camera,
  Check,
  LoaderCircle,
  TriangleAlert,
  Globe2,
  GitBranch,
} from "lucide-react";
import { toBlob } from "html-to-image";
import pkg from "../package.json";
import type { Code, Noise, C } from "./model";
import "./base.css";

export const repo = "https://github.com/drlechk/matchedfilterlab";
type T = (de: string, en: string) => string;
const Language = createContext(true);
export function useText() {
  const de = useContext(Language);
  const t: T = (a, b) => (de ? a : b);
  const fmt = (n: number, d = 2) =>
    Number(n.toFixed(d)).toLocaleString(de ? "de" : "en", {
      maximumFractionDigits: d,
      useGrouping: false,
    });
  const value = ([a, b]: C) =>
    fmt(a) +
    (Math.abs(b) < 0.005
      ? ""
      : (b < 0 ? " − " : " + ") + fmt(Math.abs(b)) + "j");
  const code = (c: Code) =>
    c.startsWith("b")
      ? "Barker " + c.slice(1)
      : c.startsWith("m")
        ? t("M-Folge ", "m-sequence ") + c.slice(1)
        : (
            {
              rect: t("Rechteck 13", "Rectangle 13"),
              lfm: t("Linearer Chirp", "Linear chirp"),
              frank: "Frank 8 × 8",
              zc: "Zadoff–Chu 63",
              custom: t("Eigener Code", "Custom code"),
              example: "(1, 2, −1)",
            } as Record<string, string>
          )[c];
  const noise = (n: Noise) =>
    ({
      gaussian: t("Weißes Gaußrauschen", "White Gaussian"),
      uniform: t("Gleichverteilt", "Uniform"),
      impulse: t("Impulsrauschen", "Impulsive"),
      colored: t("Farbig · AR(1)", "Colored · AR(1)"),
      none: t("Kein Rauschen", "No noise"),
    })[n];
  return { de, t, fmt, value, code, noise };
}
function pref(key: string) {
  try {
    return localStorage.getItem("mfl-" + key) !== "false";
  } catch {
    return true;
  }
}
export function Frame({
  children,
  nav,
  action,
}: {
  children: ReactNode;
  nav?: ReactNode;
  action?: ReactNode;
}) {
  const [de, setDe] = useState(() =>
    new URLSearchParams(location.search).get("lang")
      ? new URLSearchParams(location.search).get("lang") === "de"
      : pref("de"),
  );
  const [dark, setDark] = useState(() => pref("dark"));
  useLayoutEffect(() => {
    document.documentElement.lang = de ? "de" : "en";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document
      .querySelector("meta[name=theme-color]")
      ?.setAttribute("content", dark ? "#0d1017" : "#f3f5fa");
    try {
      localStorage.setItem("mfl-de", String(de));
      localStorage.setItem("mfl-dark", String(dark));
    } catch {
      /* optional */
    }
  }, [de, dark]);
  const offline = location.protocol === "file:";
  const Brand = nav ? "a" : "div";
  const home = offline ? "https://drlechk.github.io/matchedfilterlab/" : "./";
  const theme = dark
    ? de
      ? "Hellmodus"
      : "Light mode"
    : de
      ? "Dunkelmodus"
      : "Dark mode";
  return (
    <Language.Provider value={de}>
      <header>
        <div className="bar">
          <Brand
            className="brand"
            {...(nav
              ? {
                  href: home,
                  title: de ? "Zur Startseite" : "Back to home",
                  ...(offline ? { target: "_blank", rel: "noreferrer" } : {}),
                }
              : {})}
          >
            <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden>
              <defs>
                <linearGradient id="l" x2="1" y2="1">
                  <stop stopColor="#a28dff" />
                  <stop offset="1" stopColor="#6646ee" />
                </linearGradient>
              </defs>
              <rect width="40" height="40" rx="11" fill="url(#l)" />
              <path
                d="M5 23h6l4 -8l5 16l5 -22l4 14h6"
                fill="none"
                stroke="white"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
            Matched Filter Lab<small>v{pkg.version}</small>
          </Brand>
          {nav}
          <div className="tools">
            {action}
            <button
              className="language"
              title={de ? "Switch to English" : "Auf Deutsch wechseln"}
              onClick={() => setDe(!de)}
            >
              <Globe2 />
              {de ? "DE" : "EN"}
            </button>
            <button
              title={theme}
              aria-label={theme}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      {children}
    </Language.Provider>
  );
}
export function Footer() {
  const { t } = useText();
  return (
    <footer>
      <span>Matched Filter Lab · v{pkg.version}</span>
      <a href={repo} target="_blank" rel="noreferrer">
        <GitBranch />
        {t("Quellcode auf GitHub", "Source on GitHub")}
      </a>
    </footer>
  );
}
export function Capture({ title }: { title: string }) {
  const { t } = useText();
  const [state, set] = useState(0);
  const Icon = [Camera, LoaderCircle, Check, TriangleAlert][state];
  const label =
    state === 3
      ? t("Export fehlgeschlagen", "Export failed")
      : t("PNG speichern", "Save PNG") + " · " + title;
  async function capture(btn: HTMLButtonElement) {
    if (state === 1) return;
    const target = btn.closest<HTMLElement>(".panel")!;
    set(1);
    try {
      await document.fonts.ready;
      const blob = await toBlob(target, {
        pixelRatio: 2,
        preferredFontFormat: "woff2",
        cloneTimeSliceMs: 0,
        backgroundColor: getComputedStyle(target).backgroundColor,
        filter: (node) => !node.matches?.(".capture,.omit"),
        style: {
          margin: "0",
          transform: "none",
          boxShadow: "none",
          position: "relative",
          inset: "auto",
        },
      });
      if (!blob) throw Error("PNG");
      const a = document.createElement("a");
      a.download =
        "MatchedFilterLab-" + title.replace(/[^\p{L}\p{N}]+/gu, "-") + ".png";
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      set(2);
    } catch (e) {
      console.error(e);
      set(3);
    }
    setTimeout(() => set(0), 2000);
  }
  return (
    <button
      className="capture"
      title={label}
      aria-label={label}
      onClick={(e) => capture(e.currentTarget)}
    >
      <Icon />
    </button>
  );
}
export function Panel({
  title,
  icon,
  children,
  tools,
  color = "violet",
  className = "",
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  tools?: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <section className={"panel " + className}>
      <div className="heading">
        <h2 className={color}>
          {icon}
          <span>{title}</span>
        </h2>
        {tools}
        <Capture title={title} />
      </div>
      {children}
    </section>
  );
}
export function Range({
  label,
  min,
  max,
  step = 1,
  disabled = false,
  v,
  unit = "",
  set,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  v: number;
  unit?: string;
  set: (n: number) => void;
}) {
  const { fmt } = useText();
  return (
    <label className="range">
      <span>
        {label}
        <output>
          {fmt(v, 3)} {unit}
        </output>
      </span>
      <input
        aria-label={label}
        type="range"
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => set(+e.target.value)}
        style={{
          background:
            "linear-gradient(to right,var(--accent) " +
            ((v - min) / (max - min)) * 100 +
            "%,var(--track) 0)",
        }}
      />
    </label>
  );
}
export function Toggle({
  label,
  on,
  set,
}: {
  label: string;
  on: boolean;
  set: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="toggle"
      role="switch"
      aria-checked={on}
      onClick={() => set(!on)}
    >
      <i />
      {label}
    </button>
  );
}
