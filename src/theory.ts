type Pair = [string, string];
type Chapter = { title: Pair; body: (Pair | string)[] };
const math = String.raw;
export const chapters: Chapter[] = [
  {
    title: ["Vom Echo zum Messwert", "From echo to measurement"],
    body: [
      [
        "Wähle im Signalweg einen Code und beobachte die drei Zeitachsen mit dem gemeinsamen Cursor. Violett zeigt die bekannte Vorlage, Orange die Aufnahme und Mint den Filterausgang. Die Abtastzeit ist Tₛ = 1/fₛ. Die Schaltfläche „ms“ wechselt von Indizes zu Zeiten. Das Labor rechnet zeitdiskret im Basisband.",
        "Choose a waveform in Signal path and inspect all three time axes with the linked cursor. Violet shows the known template, orange the recording and mint the filter output. The sample interval is Tₛ = 1/fₛ. Use “ms” to switch from indices to time. The lab uses a discrete-time baseband model.",
      ],
      [
        "Über dem Sendesignal steht jeder Chip einmal, auch wenn er mehrere Abtastwerte lang ist. Gestrichelte Linien trennen die Chips, sobald Platz für die direkte Zuordnung ist. Bei Frank und Zadoff–Chu zeigt die Zeile die jeweilige Phase in Grad.",
        "Each chip appears once above the transmitted signal, even when it spans several samples. Dashed lines separate chips when the labels fit over the waveform. For Frank and Zadoff–Chu the row shows each phase in degrees.",
      ],
      math`d(n)=A x(n-L)+N(n),\qquad E_x=\sum_{m=0}^{M-1}|x(m)|^2`,
      [
        "Die M Werte x sind außerhalb der Vorlage null. Das Echo hat Amplitude A und erreicht den Empfänger nach L Schritten. N ist additives Rauschen. d bezeichnet die gesamte Aufnahme. Außerhalb der Aufnahme setzt die Rechnung auch d auf null. Die gestrichelten Referenzen zeigen die ungestörten Signalanteile.",
        "The M samples of x are zero outside the template. The echo has amplitude A and reaches the receiver after L samples. N is additive noise. The observation d is also extended with zeros beyond the recording. Dashed references show the noise-free components.",
      ],
      [
        "Stelle A auf null. Der Empfänger meldet weiterhin den größten Betrag im Suchfenster. Eine Detektion erfordert zusätzlich eine Schwelle, die zur gewünschten Fehlalarmrate passt.",
        "Set A to zero. The receiver still reports the largest magnitude in the search interval. Declaring detection also requires a threshold chosen for the desired false alarm rate.",
      ],
    ],
  },
  {
    title: [
      "Optimale Gewichte und Kausalität",
      "Optimal weights and causality",
    ],
    body: [
      [
        "Für ein kausales lineares Filter mit Impulsantwort h ist die Faltung am Zeitpunkt n eine gewichtete Summe der bisher eingetroffenen Werte. Der Stern am Wert bedeutet komplexe Konjugation.",
        "For a causal linear filter with impulse response h, convolution at index n is a weighted sum of samples received so far. A superscript star denotes complex conjugation.",
      ],
      math`z(n)=(h*d)(n)=\sum_{\ell\ge 0} h(\ell)d(n-\ell)`,
      [
        "Betrachte zunächst die ungestörte Vorlage ohne Verzögerung mit A = 1. Für einen festen Referenzindex n₁ und Filterenergie Eₕ liefert die Cauchy-Schwarz-Ungleichung eine obere Grenze für den Betrag der Antwort y.",
        "First consider the undelayed, clean template with A = 1. For a fixed reference index n₁ and filter energy Eₕ, the Cauchy–Schwarz inequality bounds the magnitude of the response y.",
      ],
      math`\left|\sum_{\ell\ge0} h(\ell)x(n_1-\ell)\right|^2\leq E_h\sum_{m\le n_1}|x(m)|^2`,
      [
        "Gleichheit gilt für proportionale Vektoren h(ℓ) und x*(n₁−ℓ). Für jeden anderen Entwurf lässt sich h in eine parallele und eine orthogonale Komponente zerlegen. Die orthogonale Komponente erhöht nur die Filterenergie. Ein früher Zeitpunkt nutzt lediglich die bereits eingetroffene Teilenergie.",
        "Equality holds for proportional vectors h(ℓ) and x*(n₁−ℓ). Any other design splits into parallel and orthogonal components. The orthogonal component only adds filter energy. An early observation can exploit only the energy received so far.",
      ],
      math`n_1=M-1,\quad h(\ell)=Kx^*(n_1-\ell),\quad E_h=|K|^2 E_x`,
      [
        "Das Labor wählt die kleinste kausale Verzögerung für die ganze Vorlage. Spiegeln und Konjugieren gleichen die Phasen aus. Ein späterer Referenzindex fügt nur Verzögerung hinzu.",
        "The lab chooses the shortest causal delay for the complete template. Reversal and conjugation align the phases. A later reference index merely adds delay.",
      ],
    ],
  },
  {
    title: ["Faltung von Hand", "Convolution by hand"],
    body: [
      [
        "Im Signalfluss führt der Kanal das verzögerte und skalierte Sendesignal zum Addierer. Dort kommt N(n) hinzu. Die orange Kurve zeigt den Empfang d(n), die gestrichelte Kurve das ungestörte Echo. Der gestrichelte Zweig im Graphen zeigt, wie die bekannte Vorlage x(n) die Filtergewichte festlegt. Die Schattierung im Empfangsdiagramm markiert die gerade verwendeten Werte.",
        "In the signal flow diagram, the channel sends a delayed and scaled copy of the transmitted signal to the adder. Noise N(n) is added there. The orange trace shows the recording d(n) and the dashed trace shows the clean echo. The dashed branch in the diagram shows how the known template x(n) determines the filter weights. The shaded region in the received signal identifies the samples in use.",
      ],
      [
        "Wähle (1, 2, −1) und öffne die Faltung. Bei K = 1 lautet die Impulsantwort (−1, 2, 1). Im Überlagerungsdiagramm läuft k entlang der Aufnahme. Das Filter wird für die Faltung nochmals gespiegelt und um n verschoben. Die markierte Fläche zeigt das aktuelle Fenster.",
        "Select (1, 2, −1) and open Convolution. For K = 1 the impulse response is (−1, 2, 1). In the overlap plot, k runs through the recording. Convolution reverses the filter again and shifts it by n. The shaded region is the current window.",
      ],
      math`z(n)=\sum_k d(k)h(n-k)=K\sum_{m=0}^{M-1} d(n-n_1+m)x^*(m)`,
      [
        "Drücke Start. Die Ausgangskurve wächst mit jeder Verschiebung um einen Wert. Pausiere und verschiebe n mit den Pfeilen, dem Regler oder per Klick in die Faltungssumme. Bei komplexen Codes zeigt die Überlagerung die Realteile. Die Tabelle und die Summe verwenden die vollständigen komplexen Werte. Der feste Datensatz ist d = (0,2 / −0,1 / 0,2 / 0,8 / 2,1 / −0,8 / −0,1 / 0,1).",
        "Press Play. Each shift adds one point to the output. Pause and move n with the arrows, slider or by clicking the convolution sum. For complex codes the overlap shows real parts. The table and sum use full complex values. The fixed record is d = (0.2, −0.1, 0.2, 0.8, 2.1, −0.8, −0.1, 0.1).",
      ],
      math`z(5)=(-1)(-0.8)+2(2.1)+1(0.8)=5.8`,
      [
        "Der höchste Eingangswert liegt bei 4, der Ausgangspeak bei 5. Nach Abzug von n₁ = 2 bleiben L̂ = 3 und bei fₛ = 2 kHz eine Laufzeit von 1,5 ms. „Frei simulieren“ behält die Vorlage und ersetzt die feste Aufnahme durch das Kanalmodell.",
        "The largest input occurs at 4 and the output peak at 5. Subtracting n₁ = 2 gives L̂ = 3 and a delay of 1.5 ms at fₛ = 2 kHz. “Simulate freely” retains the template and replaces the record with the channel model.",
      ],
    ],
  },
  {
    title: ["Autokorrelation und Laufzeit", "Autocorrelation and delay"],
    body: [
      math`r_{xx}^{e}(k)=\sum_m x(m+k)x^*(m),\quad y(n)=AK r_{xx}^{e}(n-n_1-L)`,
      [
        "Einsetzen von d in die Faltung liefert z = y + h ∗ N. Für das ungestörte Echo ist |rₓₓ(k)| ≤ Eₓ, mit Gleichheit bei Verschiebung null. Dort addieren sich die Einzelenergien. Bei einer falschen Verschiebung löschen sich Phasen zum Teil aus.",
        "Substitution of d gives z = y + h ∗ N. For the clean echo, |rₓₓ(k)| ≤ Eₓ with equality at zero lag. Individual energies add there. At a different lag phases can partly cancel.",
      ],
      math`n_0=L+n_1,\quad \widehat n_0=\arg\max_{M-1\le n<N_d}|z(n)|,\quad \widehat L=\widehat n_0-n_1`,
      [
        "N_d ist die Aufnahmelänge. Nur vollständige Fenster nehmen an der Suche teil. Bei Gleichstand gewinnt der erste Index. Der Ausgang enthält auch den auslaufenden Teil der linearen Faltung. „Hüllkurve“ zeigt den Betrag des Basisbandsignals, bei reellen Folgen den Absolutwert.",
        "N_d is the record length. Only full windows participate in the search. Ties go to the earliest index. The displayed output includes the tail of the linear convolution. “Envelope” shows baseband magnitude, which is the absolute value for real sequences.",
      ],
      math`\widehat\tau=\widehat L T_s,\qquad \widehat R=c\widehat\tau/2`,
      [
        "Bei einem Echo mit Hin- und Rückweg ist c die Ausbreitungsgeschwindigkeit. Für eine einfache Strecke entfällt der Faktor ½. Ein Abtastschritt begrenzt das Zeitraster. Die Breite des Hauptmaximums bestimmt mit, wie gut sich nahe Echos trennen lassen.",
        "For round-trip echoes c is the propagation speed. Omit the factor ½ for one-way propagation. The sample interval sets the timing grid. Mainlobe width affects how well close echoes can be resolved.",
      ],
    ],
  },
  {
    title: ["Rauschen und SNR-Gewinn", "Noise and SNR gain"],
    body: [
      [
        "Der SNR-Regler bezieht sich auf die mittlere Leistung der aktiven Vorlage bei A = 1. Das Labor erzeugt Rauschen mit der dazu passenden theoretischen Varianz. Eine kurze Realisierung kann davon abweichen. Für komplexe Signale teilen sich Real- und Imaginärteil die Leistung.",
        "The SNR slider refers to average active template power at A = 1. The lab generates noise with the corresponding theoretical variance. A short realization may deviate. Real and imaginary components share the power for complex signals.",
      ],
      math`\sigma^2=\frac{E_x}{M}10^{-\mathrm{SNR}_{\rm ref}/10},\quad \mathrm{SNR}_{\rm in}=\frac{A^2 E_x}{M\sigma^2}`,
      [
        "Weißes, mittelwertfreies Rauschen hat unkorrelierte Abtastwerte. In der mittleren Ausgangsleistung verschwinden die Kreuzterme. Damit maximiert die angepasste Gewichtung den Abtast-SNR. Die folgenden Verhältnisse sind linear.",
        "Zero-mean white noise has uncorrelated samples. Cross terms vanish in mean output power. Matched weights therefore maximize sample SNR. The following ratios are linear.",
      ],
      math`\mathrm E|(h*N)(n_0)|^2=\sigma^2 E_h,\qquad \mathrm{SNR}_{\rm out}=\frac{A^2|K|^2 E_x^2}{\sigma^2 |K|^2 E_x}=M\,\mathrm{SNR}_{\rm in}`,
      [
        "Verdopple K. Signal und Rauschen verdoppeln ihre Amplituden, das Verhältnis bleibt gleich. Der Gewinn gegenüber dem mittleren Eingangs-SNR beträgt 10 log₁₀ M dB. Mehr Werte je Chip verlängern bei fester Abtastrate den Puls und erhöhen seine Energie. Das ist kein kostenloser Gewinn durch bloßes Neuabtasten.",
        "Double K. Both signal and noise amplitudes double and the ratio stays fixed. Gain over mean input SNR is 10 log₁₀ M dB. More samples per chip at fixed sample rate lengthen the pulse and increase energy. Resampling alone does not give free gain.",
      ],
      [
        "Gaußrauschen, gleichverteiltes Rauschen und die Impulsmischung sind weiß. Bei der Mischung haben 4 % der Werte vor gemeinsamer Normierung zehnfache Standardabweichung. Das farbige AR(1)-Modell korreliert Nachbarn mit 0,9. Hier wäre eine Vorweißung von Vorlage und Empfang nötig, um die weiße Lösung zu nutzen. Der Strich in den Messwerten kennzeichnet Fälle ohne anwendbare endliche SNR-Angabe.",
        "Gaussian, uniform and impulsive mixture noise are white. In the mixture, 4% of samples have tenfold standard deviation before common normalization. Colored AR(1) noise has adjacent correlation 0.9. Prewhitening both template and observation would allow the white-noise solution. A dash indicates cases with no applicable finite SNR result.",
      ],
    ],
  },
  {
    title: [
      "Codewahl und Pulskompression",
      "Code selection and pulse compression",
    ],
    body: [
      [
        "Im Codevergleich zählt ein Wert pro Chip. Die größte normierte Nebenkeule bestimmt das Verhältnis PSLR. Je negativer der Wert, desto schwächer ist das stärkste Nebenmaximum. Die Berechnung verwendet alle von null verschiedenen Verschiebungen ohne zyklisches Umschlagen.",
        "Code comparison takes one sample per chip. The largest normalized sidelobe determines PSLR. More negative values mean a weaker highest sidelobe. The calculation uses every nonzero lag without cyclic wraparound.",
      ],
      math`\mathrm{PSLR}=20\log_{10}\left(\max_{k\ne0}|r_{xx}^{e}(k)|/E_x\right)\;\mathrm{dB}`,
      [
        "Dreizehn Einsen und Barker 13 besitzen jeweils Energie 13. Beim Rechteck bleiben nach einem Schritt zwölf gleichgerichtete Produkte. Beim Barker-Code begrenzen Vorzeichenwechsel alle Nebenmaxima auf höchstens eins. Das Verhältnis Hauptmaximum zu größtem Nebenmaximum steigt von 13/12 auf 13.",
        "Thirteen ones and Barker 13 both have energy 13. For the rectangle twelve aligned products remain after one shift. Barker signs limit all sidelobes to at most one. The main-to-largest-sidelobe ratio rises from 13/12 to 13.",
      ],
      [
        "M-Folgen entstehen aus rückgekoppelten Schieberegistern. Frank nutzt ein Raster von Phasen, Zadoff–Chu eine quadratische Phase. Ideale periodische Korrelationseigenschaften garantieren bei endlicher, aperiodischer Überlappung keine verschwindenden Nebenkeulen. Eigene Codes verwenden + und − für die beiden Phasen 0 und π.",
        "Maximal length sequences use feedback shift registers. Frank uses a phase grid and Zadoff–Chu uses quadratic phase. Ideal periodic correlation properties do not guarantee zero sidelobes for finite aperiodic overlap. Custom codes use + and − for phases 0 and π.",
      ],
      math`x(m)=\exp\!\left(j\pi\frac{B}{f_s M}\left(m-\frac{M-1}{2}\right)^2\right)`,
      [
        "Beim linearen Chirp wächst die Phasendifferenz linear. Die Frequenz durchläuft ungefähr −B/2 bis B/2. Schalte das Rauschen ab und erhöhe die Bandbreite. Die charakteristische Breite des komprimierten Pulses sinkt in der Größenordnung 1/B, während die Sendeenergie gleich bleibt.",
        "For the linear chirp the phase difference grows linearly. Frequency sweeps approximately from −B/2 to B/2. Turn noise off and increase bandwidth. The compressed pulse width scales approximately as 1/B at constant transmit energy.",
      ],
    ],
  },
  {
    title: ["Spektren und Filterwirkung", "Spectra and filtering"],
    body: [
      math`H(e^{j\theta})=K e^{-j\theta n_1}X^*(e^{j\theta}),\qquad Z=HD`,
      [
        "Mit θ = 2πf/fₛ folgt aus der Zeitspiegelung und Konjugation das konjugierte Spektrum mit linearer Phase. Bei K = 1 sind die Beträge deckungsgleich. Für das reine Echo gilt |Y| = A|K| |X|². Weißes Rauschen erhält am Ausgang die Leistungsdichte σ²|H|². Deren Mittel über eine Frequenzperiode ergibt nach Parseval σ²Eₕ.",
        "With θ = 2πf/fₛ, reversal and conjugation yield a conjugated spectrum with linear phase. Magnitudes coincide at K = 1. The clean echo gives |Y| = A|K| |X|². Output noise power density for white noise is σ²|H|². Averaging over one frequency period gives σ²Eₕ by Parseval.",
      ],
      [
        "Die FFT verwendet die ganze Folge und ergänzt Nullen bis zur nächsten Zweierpotenz ab mindestens 512 Punkten. Das verfeinert das Frequenzraster. Die Auflösung hängt weiterhin von der Beobachtungszeit ab. Der dB-Modus bezieht alle Kurven einer Karte auf dasselbe Maximum und begrenzt die Anzeige bei −80 dB.",
        "The FFT uses the whole sequence and pads to the next power of two with at least 512 points. This refines the frequency grid. Resolution still depends on observation time. In dB mode all traces in a card share one maximum and the display is clipped at −80 dB.",
      ],
    ],
  },
  {
    title: ["Mehrere Zeichen erkennen", "Deciding between symbols"],
    body: [
      [
        "Bei bekannter Zeitlage bildet ein Filter je Hypothese das innere Produkt. Bei weißem Gaußrauschen und gleichen Vorwahrscheinlichkeiten minimiert die beste Entscheidung den quadratischen Abstand zum Empfangsvektor.",
        "At known timing a filter computes the inner product for each hypothesis. With white Gaussian noise and equal priors, the optimal decision minimizes squared distance to the observation.",
      ],
      math`\|d-x_i\|^2=\|d\|^2+E_i-2\operatorname{Re}\underbrace{\sum_m d(m)x_i^*(m)}_{z_i}`,
      [
        "Bei gleichen Energien und bekannter, kompensierter Phase gewinnt der größte Realteil. Für eine unbekannte gemeinsame Phase maximiert man über die Drehung und vergleicht die Beträge. Entgegengesetzte Vorlagen wären dann ununterscheidbar. Kleine gegenseitige Kreuzkorrelation hilft, Verwechslungen zu vermeiden.",
        "For equal energies and known, compensated phase, the largest real part wins. With unknown common phase, maximize over rotation and compare magnitudes. Opposite templates would then be indistinguishable. Small cross-correlation helps avoid confusion.",
      ],
      [
        "Im Codevergleich sind (1, 1) und (1, −1) orthogonal. Die Messung (0,8 / −1,1) liefert −0,3 und 1,9. Drehe sie um 180° ohne Phasenkorrektur. Die kohärente Regel wechselt das Zeichen, die Betragsregel bleibt stabil.",
        "In Code comparison (1, 1) and (1, −1) are orthogonal. The observation (0.8, −1.1) yields −0.3 and 1.9. Rotate it by 180° without compensation. The coherent rule switches symbol while the magnitude rule is unchanged.",
      ],
    ],
  },
];
