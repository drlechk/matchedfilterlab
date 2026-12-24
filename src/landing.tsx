import { createRoot } from "react-dom/client";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Shuffle,
  Radio,
  Activity,
  MonitorDown,
} from "lucide-react";
import { Frame, Range, useText, Footer, Capture } from "./ui";
import {
  initial,
  simulate,
  abs,
  signal,
  preset,
  autocorrelation,
  type Code,
} from "./model";
import { downloadName } from "./release";
import { Plot } from "./Plot";
import "./landing.css";
function Home() {
  const { t, de } = useText();
  const [snr, setSnr] = useState(initial.snr);
  const [seed, setSeed] = useState(initial.seed);
  const r = simulate({ ...initial, snr, seed });
  const url = "./run.html?lang=" + (de ? "de" : "en");
  const examples: [Code, string, string][] = [
    [
      "b13",
      t("Barker-Code", "Barker code"),
      t(
        "Vergleiche die Nebenmaxima von 13 Chips mit denen eines Rechteckpulses.",
        "Compare the sidelobes of 13 chips with those of a rectangular pulse.",
      ),
    ],
    [
      "lfm",
      t("Pulskompression", "Pulse compression"),
      t(
        "Verändere die Bandbreite eines Chirps und beobachte die Breite des Peaks.",
        "Change the bandwidth of a chirp and watch the peak width change.",
      ),
    ],
    [
      "example",
      t("Faltung in Schritten", "Step through convolution"),
      t(
        "Verschiebe die Vorlage und rechne die Summe aus drei Produkten nach.",
        "Shift the template and check the sum of three products by hand.",
      ),
    ],
  ];
  return (
    <>
      <main className="wrap">
        <div className="hero">
          <section className="intro">
            <div className="eyebrow">
              <i />
              {t(
                "Interaktive Signalverarbeitung",
                "Interactive signal processing",
              )}
            </div>
            <h1>
              {t("Das Signal im", "Find the signal")}
              <br />
              <em>{t("Rauschen", "in the noise")}</em>
              {t(" finden.", ".")}
            </h1>
            <p>
              {t(
                "Sende einen Code, füge Rauschen hinzu und verfolge, wie das Matched Filter die Ankunftszeit des Signals bestimmt.",
                "Send a code, add noise and see how a matched filter measures the arrival time of the signal.",
              )}
            </p>
            <div className="actions">
              <a
                className="btn primary"
                href={url + "&snr=" + snr + "&seed=" + seed}
              >
                {t("Labor öffnen", "Open lab")}
                <ArrowRight />
              </a>
              <a
                className="btn"
                href={"./" + downloadName}
                download={downloadName}
              >
                <Download />
                {t("HTML herunterladen", "Download HTML")}
              </a>
            </div>
            <div className="offline">
              <MonitorDown />
              {t(
                "Eine Datei. Offline nutzbar. Ohne Installation.",
                "One file. Works offline. No installation.",
              )}
            </div>
          </section>
          <div className="panel preview">
            <div className="heading">
              <h2 className="amber">
                <Radio />
                <span>{t("Empfangssignal", "Received signal")}</span>
              </h2>
              <small>Barker 13</small>
              <Capture title={t("Vorschau", "Preview")} />
            </div>
            <Plot
              traces={[
                { data: r.d.map((c) => c[0]), name: "d(n)", color: "amber" },
              ]}
              height={138}
              size={r.z.length}
            />
            <div className="heading">
              <h2 className="mint">
                <Activity />
                <span>{t("Filterausgang", "Filter output")}</span>
              </h2>
              <small className="mint">|z(n)|</small>
            </div>
            <Plot
              traces={[
                { data: r.z.map(abs), name: "|z|", color: "mint", fill: true },
              ]}
              markers={[
                { i: r.peak, label: "Peak · " + r.peak, color: "mint" },
              ]}
              height={164}
            />
            <div className="adjust">
              <Range
                label={t("Signal-Rausch-Abstand", "Signal-to-noise ratio")}
                min={-24}
                max={30}
                unit="dB"
                v={snr}
                set={setSnr}
              />
              <button
                title={t("Neues Rauschen", "New noise")}
                aria-label={t("Neues Rauschen", "New noise")}
                onClick={() => setSeed((seed + 1) % 1000000)}
              >
                <Shuffle />
              </button>
            </div>
          </div>
        </div>
        <div className="section-title">
          <h2>{t("Versuche", "Experiments")}</h2>
          <i />
        </div>
        <div className="examples">
          {examples.map(([c, name, detail], i) => {
            const samples = signal(preset(c));
            const data =
              i === 0
                ? autocorrelation(samples.filter((_, k) => k % 6 === 0))
                : samples.map((a) => a[0]);
            return (
              <section className="panel" key={c}>
                <div className="row">
                  <svg
                    viewBox="0 0 170 46"
                    className={["violet", "mint", "amber"][i]}
                  >
                    <path
                      stroke="var(--track)"
                      d={"M0 " + (i === 0 ? 43 : i === 1 ? 23 : 30) + "H170"}
                    />
                    {i === 1 ? (
                      <polyline
                        points={data
                          .map((v, k) => (k * 169) / 127 + "," + (23 + 18 * v))
                          .join(" ")}
                        stroke="currentColor"
                        fill="none"
                        strokeWidth="1.6"
                      />
                    ) : (
                      data.map((v, k) => (
                        <path
                          d={
                            "M" +
                            ((k + 0.5) * 170) / data.length +
                            " " +
                            (i === 0 ? 43 : 30) +
                            "v" +
                            -v * (i === 0 ? 40 : 13)
                          }
                          key={k}
                          stroke="currentColor"
                          strokeWidth={i === 0 ? 3 : 12}
                          strokeLinecap={i === 0 ? "round" : "butt"}
                        />
                      ))
                    )}
                  </svg>
                  <Capture title={name} />
                </div>
                <a
                  href={
                    url +
                    "&code=" +
                    c +
                    (i === 2 ? "#convolution" : i === 0 ? "#comparison" : "")
                  }
                >
                  {name}
                  <ArrowUpRight />
                </a>
                <p>{detail}</p>
              </section>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Frame>
    <Home />
  </Frame>,
);
