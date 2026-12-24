# Matched Filter Lab

Ein interaktives Labor für zeitdiskrete Signalfilterung, Pulskompression und Laufzeitmessung. Es läuft direkt im Browser. Oberfläche und Theorie sind auf Deutsch und Englisch verfügbar. Beim ersten Start ist der Dunkelmodus aktiv.

[Startseite](https://drlechk.github.io/matchedfilterlab/) · [Labor öffnen](https://drlechk.github.io/matchedfilterlab/run.html) · [English interface](https://drlechk.github.io/matchedfilterlab/run.html?lang=en) · [Builds](https://github.com/drlechk/matchedfilterlab/actions)

## Offline verwenden

Auf der [Startseite](https://drlechk.github.io/matchedfilterlab/) **HTML herunterladen** wählen und die heruntergeladene Datei im Browser öffnen. Die Datei heißt `MatchedFilterLab-v<VERSION>.html`. Das Labor enthält alle benötigten Skripte, Stile, Schriften, Formeln, Symbole und Lizenzhinweise. Die Datei kann umbenannt oder auf einen anderen Rechner kopiert werden. Ein lokaler Webserver ist dafür nicht erforderlich.

Die Startseite selbst ist die Online-Einstiegsseite. Sie zeigt eine interaktive Vorschau mit Barker 13. **Labor öffnen** übernimmt deren SNR und Rauschfolge. Der Download enthält das Labor mit den Standardparametern.

## Bedienung

| Ansicht | Was sich untersuchen lässt |
| --- | --- |
| Signalweg | Sendevorlage, verzögertes Echo, Störung, Empfang und Filterantwort auf einer gemeinsamen Zeitachse. Der Cursor zeigt Werte desselben Index. Die Lupe vergrößert jeweils Vorlage, Echo und Peak mit eigenen Achsenausschnitten. |
| Faltung | Signalflussgraph, Sende- und Empfangssignal, Impulsantwort, verschobene Gewichtung, punktweise Produkte und Summe. Mit **Start** baut sich die Ausgangskurve Wert für Wert auf. Tempo wählen, pausieren und den Index mit Pfeilen, Regler oder Klick in die Faltungssumme ändern. Der kreisförmige Pfeil in der Wiedergabe leert den Ausgang. Die aufklappbare Tabelle enthält alle Summanden. |
| Spektren | Zweiseitige FFT von Vorlage, Filter, Aufnahme, Rauschen und Ausgang. Zwischen linearem Betrag und relativen dB wechseln. |
| Codevergleich | Normierte aperiodische Autokorrelation, Nebenmaximum und PSLR bei einem Wert pro Chip. Die Namen öffnen die jeweilige Vorlage. Ein zweiter Versuch zeigt eine Filterbank für zwei orthogonale Zeichen. |
| Theorie | Acht Kapitel mit Formeln, Herleitung, durchgerechneten Beispielen und Versuchen. Mit Escape lässt sich das Fenster schließen. |

Der **Signalfluss** oben in den Ansichten **Signalweg** und **Faltung** zeigt die aktuellen Kanal- und Filterparameter. Der obere Pfeil führt das Rauschen zum Addierer. Die gestrichelte Verbindung kennzeichnet die bekannte Sendevorlage, aus der die Impulsantwort entsteht. Der Pfeil neben der Kamera klappt die Grafik ein. Für einen PNG-Export die Grafik geöffnet lassen.

Auf großen Bildschirmen stehen links Sendesignal, Empfang und Impulsantwort. Rechts lässt sich die Faltung von der Überlagerung bis zur Summe verfolgen. Der gemeinsame Cursor verbindet Sende- und Empfangsdiagramm. Während der Wiedergabe markiert die Schattierung die Empfangswerte, die gerade in die Summe eingehen. Die Überlagerung und die Produkte enthalten zusätzlich die Nullfortsetzung. Auf kleinen Bildschirmen folgen die einzelnen Karten untereinander.

**Codewort** zeigt über dem Sendesignal die Werte der einzelnen Chips. Bei Barker 13 lautet die Folge `+1 +1 +1 +1 +1 −1 −1 +1 +1 −1 +1 −1 +1`. Reicht der Platz, stehen die Werte direkt über den zugehörigen Pulsabschnitten. Bei schmalen Diagrammen bleibt die gesamte Folge in einer kompakten, bei Bedarf mehrzeiligen Darstellung lesbar. Die Lupe vergrößert den Signalausschnitt. Frank und Zadoff–Chu zeigen stattdessen **Phasen** in Grad. Der lineare Chirp hat kein diskretes Codewort.

Das Logo im Labor führt zurück zur Startseite. In der heruntergeladenen Datei öffnet es die öffentliche Seite in einem neuen Tab. Nur dieser Aufruf benötigt eine Netzverbindung.

Die Kamera auf einer Laborkarte exportiert deren Inhalt als PNG mit doppelter Pixeldichte. Für vollständige Tabellen und lange Formeln bietet sich ein breites Browserfenster an. **CSV** speichert die Signale der aktuellen Simulation, unabhängig von der sichtbaren Ansicht. Die Filterbank im Codevergleich hat eigene Beispieldaten.

Auf kleinen Bildschirmen lassen sich die Parameter über der Simulation aufklappen. Die Sprache und das Farbschema bleiben erhalten, soweit der Browser lokalen Speicher zulässt. Bei gesperrtem Speicher funktioniert das Labor weiter. Die Simulation läuft lokal, ohne Telemetrie und ohne Upload.

## Parameter und Einheiten

| Größe | Werte | Bedeutung |
| --- | --- | --- |
| Signalform | Barker 2, 3, 4, 5, 7, 11, 13 · Rechteck 13 · M-Folge 31 und 63 · linearer Chirp · Frank 8 × 8 · Zadoff–Chu 63 · eigene Folge · Dreierbeispiel | Reelle oder komplexe Basisbandvorlage |
| Werte pro Chip | 1 bis 12 | Wiederholung jedes Chipwerts mit rechteckiger Pulsform. Die Anzahl M und damit die Energie wachsen mit. |
| Eigener Code | 1 bis 64 Zeichen | Plus und Minus entsprechen +1 und −1. |
| Chirp-Bandbreite | 10 bis 90 % der Abtastrate | Lineare Frequenzänderung über 128 komplexe Abtastwerte |
| Abtastrate | 1 bis 100 kHz | Umrechnung von Indizes in Zeiten und FFT-Bins in Frequenzen |
| Verzögerung L | 0 bis 240 | Ganzzahlige Laufzeit in Abtastschritten |
| Echoamplitude A | 0 bis 2 | Bei null besteht die Aufnahme ausschließlich aus Rauschen. |
| Referenz-SNR | −24 bis +30 dB | Mittlere aktive Vorlagenleistung bezogen auf die theoretische Rauschleistung bei A = 1 |
| Verstärkung K | 0,1 bis 4 | Skaliert die gesamte Impulsantwort. |

Die Signalform setzt die empfohlene Anzahl der Abtastwerte pro Chip. Beim Wechsel in die feste Dreiermessung oder aus ihr heraus gelten die Vorgaben des gewählten Beispiels. Der kreisförmige Pfeil stellt die Standardparameter wieder her.

### Rauschmodelle und Wiederholbarkeit

Die Pseudozufallsfolge startet mit Seed 42. **Neues Rauschen** erhöht den Seed. Beim Verstellen des SNR bleibt die zugrunde liegende Folge erhalten. Bei konstanter Vorlage verändert die Echoamplitude allein die Rauschleistung nicht.

- **Weißes Gaußrauschen** verwendet eine Box-Muller-Transformation.
- **Gleichverteiltes Rauschen** hat begrenzte Amplituden und dieselbe Sollleistung.
- **Impulsrauschen** mischt zwei Gaußverteilungen mit Standardabweichungen im Verhältnis 1 zu 10 und Gewichten 96 % und 4 %. Die gemeinsame Skalierung stellt die gewünschte Varianz ein.
- **Farbiges Rauschen** ist ein stationär initialisierter AR(1)-Prozess mit Koeffizient 0,9.
- **Kein Rauschen** isoliert die verschobene Autokorrelation.

Bei komplexen Vorlagen teilen sich Inphase- und Quadraturkomponente die Leistung. Die angegebene Varianz ist ein Ensemblewert. Die endliche Messung wird nicht nachträglich auf eine feste Leistung normiert.

## Vier Versuche

1. **[Die Faltung nachrechnen](https://drlechk.github.io/matchedfilterlab/run.html?code=example#convolution)**. Mit **Start** beginnen und dann **Sollpeak** wählen. Für die Vorlage (1, 2, −1) und K = 1 ist h = (−1, 2, 1). Am Index 5 liefern die drei Produkte 0,8, 4,2 und 0,8. Die Summe ist 5,8. Der Beginn liegt bei 5 − 2 = 3, also bei 1,5 ms. **Frei simulieren** wechselt von der festen Aufnahme zum einstellbaren Kanal.
2. **[Rechteck und Barker 13 vergleichen](https://drlechk.github.io/matchedfilterlab/run.html?code=b13#comparison)**. Bei gleicher Energie 13 beträgt das größte Nebenmaximum 12 beziehungsweise 1. In der Signalansicht das Rauschen abschalten und einen Abtastwert pro Chip wählen, um denselben Vergleich zu sehen.
3. **[Pulskompression untersuchen](https://drlechk.github.io/matchedfilterlab/run.html?code=lfm)**. Rauschen ausschalten, Lupe aktivieren, Bandbreite von 10 auf 90 % erhöhen und die Hauptkeule im Betrag des Ausgangs betrachten. Das Spektrum wird breiter und der komprimierte Puls schmaler.
4. **[Gewinn und Fehlortung trennen](https://drlechk.github.io/matchedfilterlab/run.html?code=b13&snr=-4&seed=42)**. K verdoppeln und den theoretischen Ausgangs-SNR beobachten. Dann SNR absenken und die Rauschfolge mehrmals wechseln. Auch ohne Echo liefert eine Maximumsuche einen Index. Ein Detektor braucht zusätzlich eine geeignete Schwelle.

## Rechenmodell

Die zeitdiskrete Vorlage hat M Werte und Energie $E_x=\sum_m |x(m)|^2$. Folgen werden außerhalb ihres Trägers mit Nullen fortgesetzt. Für die Aufnahme, das kausale Filter und die lineare Faltung gilt

$$
d(n)=A x(n-L)+N(n),\qquad h(\ell)=K x^*(M-1-\ell),\qquad z(n)=\sum_\ell h(\ell)d(n-\ell).
$$

Die Cauchy-Schwarz-Ungleichung begrenzt das quadrierte Ausgangssignal am gewählten Index durch das Produkt aus Filterenergie und bis dahin verfügbarer Signalenergie. Die zeitgespiegelte, konjugierte Vorlage erreicht diese Grenze. Für weißes Rauschen ist die Ausgangsrauschleistung im vollständigen Fenster proportional zur Filterenergie. Damit maximiert dieselbe Gewichtung den SNR am Auswertezeitpunkt.

Die ungestörte Antwort ist die um $L+M-1$ verschobene aperiodische Energie-Autokorrelation, multipliziert mit $AK$. Der Empfänger durchsucht bei einer Aufnahme mit $N_d$ Werten ausschließlich vollständige Fenster.

$$
\widehat n_0=\arg\max_{M-1\le n<N_d}|z(n)|,\qquad \widehat L=\widehat n_0-(M-1).
$$

Bei gleichen Beträgen gewinnt der früheste Index. Das Diagramm zeigt alle $N_d+M-1$ Ausgangswerte einschließlich der Randbereiche. Das Basisband wird als Real- und gegebenenfalls Imaginärteil oder als Betrag dargestellt. Bei reellen Folgen entspricht die hier als Hüllkurve bezeichnete Größe dem Absolutwert. Es erfolgt keine Hilbert-Transformation.

Der Referenz-SNR bestimmt $\sigma^2=(E_x/M)10^{-\mathrm{SNR}_{ref}/10}$. Der theoretische Ausgangs-SNR beträgt bei weißem Rauschen $A^2 E_x/\sigma^2$ in linearer Darstellung. Ohne Echo, ohne Rauschen, bei der festen Einzelmessung und für korreliertes Rauschen erscheint ein Strich. Die Simulation verwendet ein einzelnes Echo, keine Vorweißung, keinen Doppler und keine gebrochenen Verzögerungen.

### Codes und Spektren

Die M-Folgen nutzen die Rekursionen zu $x^5+x^2+1$ und $x^6+x+1$ mit Einsen als Startzustand. Frank bildet acht Phasenstufen in acht Gruppen. Zadoff–Chu verwendet Länge 63 und Wurzel 5. Für alle Vorlagen gilt im Vergleich die aperiodische Konvention. Ideale zyklische Eigenschaften sind daher nur eingeschränkt sichtbar.

Die größte Nebenkeule wird als $20\log_{10}(\max_{k\ne0}|r_{xx}(k)|/E_x)$ in dB angegeben. Bei einer einzigen Probe existiert keine Nebenkeule. Die Vergleichstabelle verwendet genau einen Abtastwert pro Chip und ignoriert Kanalparameter.

Die FFT-Länge ist die kleinste Zweierpotenz ab 512, die die vollständige Faltung aufnehmen kann. Die Darstellung reicht von $-f_s/2$ bis knapp unter $f_s/2$. Linear werden unnormierte DFT-Beträge gezeigt. Im dB-Modus haben alle Kurven einer Karte einen gemeinsamen Bezugswert und eine Untergrenze von −80 dB. Bei K = 1 stimmen die Beträge der Spektren von Vorlage und Impulsantwort überein.

### CSV und Direktlinks

Die CSV verwendet Kommas als Feldtrenner, einen Dezimalpunkt und eine Kopfzeile. Die Spalten `n` und `t_ms` bezeichnen Index und Zeit. Für `x`, `h`, `echo`, `noise`, `d` und `z` gibt es jeweils `_re` und `_im`. `abs_z` enthält den Betrag der Filterantwort. Kurze Folgen werden bis zum Ende der Faltung mit Nullen aufgefüllt.

Optionale Startparameter für `run.html` sind `lang=de|en`, `code=b13|b11|b7|b5|b4|b3|b2|rect|m31|m63|lfm|frank|zc|custom|example`, `snr=-24…30` und `seed=0…999999`. Die Fragmente `#convolution` und `#comparison` öffnen die entsprechenden Ansichten. Beispiel: `run.html?lang=en&code=m31&snr=-6&seed=19#convolution`.

## Entwicklung

Benötigt werden Node.js ab 24 und npm. Der Offline-Browsertest nutzt ein lokal installiertes Google Chrome über Playwright Core.

```sh
npm ci
npm run dev
```

Der Entwicklungsserver bietet die Startseite unter `/` und das Labor unter `/run.html` an. Die Download-Datei entsteht beim Produktionsbuild.

```sh
npm test
npm run build
npm run test:offline
npm run preview
```

- `src/model.ts` enthält die komplexe Signalrechnung, die Codegeneratoren, das Kanalmodell, die Faltung und die FFT.
- `src/views.tsx` und `src/Plot.tsx` enthalten die Ansichten und responsiven SVG-Diagramme.
- `src/main.tsx`, `src/landing.tsx` und `src/ui.tsx` enthalten Einstiegspunkte, Bedienelemente, Sprache, Farbschema und Export.
- `src/theory.ts` und `src/Guide.tsx` enthalten den zweisprachigen Theorieteil mit KaTeX.
- `src/model.test.ts` prüft unter anderem die bekannte Messung, die Peaklage für alle Codes, Rauschleistung, Nebenkeulen, den Faltungssatz und die Formeln.
- `smoke.mjs` kopiert die HTML-Datei in ein separates temporäres Verzeichnis. Ein Chrome-Kontext ohne Netzwerk prüft die Seiten, Ansichten, Exporte und mobile Darstellung. Mit `SHOTS=1 npm run test:offline` entstehen zusätzlich Screenshots im temporären Verzeichnis.

## Build und Veröffentlichung

Vite baut mit relativen Pfaden und bettet JavaScript, CSS, WOFF2-Schriften und die Hinweise der verwendeten Laufzeitbibliotheken ein. Die Ausgabe in `dist/` umfasst drei Dateien.

| Datei | Verwendung |
| --- | --- |
| `index.html` | Landingpage mit Vorschau und Download |
| `run.html` | Labor unter einer stabilen Adresse |
| `MatchedFilterLab-v<VERSION>.html` | Bytegleiche Kopie des Labors für die Offline-Nutzung |

Die Version stammt aus `package.json`. Für die nächste Patchversion aktualisiert `npm version patch --no-git-tag-version` Paket und Lockdatei. Danach Tests und Build ausführen und die Änderungen gemeinsam einchecken. Generierte Dateien bleiben außerhalb von Git.

[Der Workflow](.github/workflows/build.yml) installiert die festgeschriebenen Abhängigkeiten, führt Rechentests, TypeScript-Prüfung, Build und Offline-Test aus und archiviert die versionierte HTML-Datei. Pull Requests gegen `main` durchlaufen die Prüfung. Erfolgreiche Pushes auf `main` sowie manuelle Starts auf diesem Branch veröffentlichen `dist/` mit GitHub Pages im Environment `github-pages`. Für einen Fork unter **Settings → Pages → Build and deployment** die Quelle **GitHub Actions** wählen und den Repository-Link in `src/ui.tsx` sowie die URLs dieser README anpassen.

## English quick start

Open the [English lab](https://drlechk.github.io/matchedfilterlab/run.html?lang=en) or use **Download HTML** on the landing page. The versioned file runs directly from disk. Choose a waveform, adjust delay, echo amplitude and noise, and read the measured arrival from the peak after subtracting the filter delay. Enable **Codeword** to see chip values or **Phases** for polyphase codes. The **Signal flow** diagram in **Signal path** and **Convolution** shows the channel, noise input and template branch. Press **Play** to reveal the output step by step. The table exposes every term, **Spectra** compares two-sided FFT magnitudes and **Code comparison** shows normalized sidelobes. **Theory** contains the complete English guide. Camera buttons save individual panels as PNG. The CSV button exports the full complex sample data.
