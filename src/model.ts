import FFT from "fft.js";

export const codes = [
  "b13",
  "b11",
  "b7",
  "b5",
  "b4",
  "b3",
  "b2",
  "rect",
  "m31",
  "m63",
  "lfm",
  "frank",
  "zc",
  "custom",
  "example",
] as const;
export const noises = [
  "gaussian",
  "uniform",
  "impulse",
  "colored",
  "none",
] as const;
export type Code = (typeof codes)[number];
export type Noise = (typeof noises)[number];
export type C = [number, number];
export const zero: C = [0, 0];
export const seq = <T>(n: number, fn: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => fn(i));
export const real = (x: number): C => [x, 0];
export const polar = (phase: number): C => [Math.cos(phase), Math.sin(phase)];
export const abs = ([a, b]: C) => Math.hypot(a, b);
export const scale = ([a, b]: C, k: number): C => [a * k, b * k];
export const add = ([a, b]: C, [x, y]: C): C => [a + x, b + y];
export const mul = ([a, b]: C, [x, y]: C): C => [a * x - b * y, a * y + b * x];
export const energy = (x: C[]) => x.reduce((s, [a, b]) => s + a * a + b * b, 0);
export type Config = {
  code: Code;
  sps: number;
  custom: string;
  delay: number;
  gain: number;
  amplitude: number;
  noise: Noise;
  snr: number;
  seed: number;
  fs: number;
  sweep: number;
  fixed: boolean;
};
export const initial: Config = {
  code: "b13",
  sps: 6,
  custom: "+++-+--",
  delay: 56,
  gain: 1,
  amplitude: 1,
  noise: "gaussian",
  snr: -4,
  seed: 42,
  fs: 10,
  sweep: 70,
  fixed: false,
};
const barker: Record<string, string> = {
  b13: "+++++--++-+-+",
  b11: "+++---+--+-",
  b7: "+++--+-",
  b5: "+++-+",
  b4: "++-+",
  b3: "++-",
  b2: "+-",
  rect: "+++++++++++++",
};
export function preset(code: Code): Config {
  if (code === "example")
    return { ...initial, code, fixed: true, sps: 1, delay: 3, fs: 2 };
  if (code === "lfm" || code === "frank" || code === "zc")
    return { ...initial, code, sps: 1 };
  if (code.startsWith("m")) return { ...initial, code, sps: 2 };
  return { ...initial, code };
}
export function chips(p: Config): C[] {
  const { code } = p;
  if (code === "example") return [1, 2, -1].map(real);
  if (code === "lfm")
    return seq(128, (i) =>
      polar((((Math.PI * p.sweep) / 100) * (i - 63.5) ** 2) / 128),
    );
  if (code === "zc")
    return seq(63, (i) => polar((-Math.PI * 5 * i * (i + 1)) / 63));
  if (code === "frank")
    return seq(64, (i) =>
      polar((2 * Math.PI * Math.floor(i / 8) * (i % 8)) / 8),
    );
  if (code === "m31" || code === "m63") {
    const k = code === "m31" ? 5 : 6,
      bits = Array<number>(k).fill(1);
    for (let i = k; i < 2 ** k - 1; i++)
      bits.push(bits[i - k] ^ bits[i - k + (k === 5 ? 2 : 1)]);
    return bits.map((b) => real(b * 2 - 1));
  }
  return [...(code === "custom" ? p.custom : barker[code])].map((c) =>
    real(c === "+" ? 1 : -1),
  );
}
export function signal(p: Config) {
  const x = chips(p);
  return seq(x.length * p.sps, (i) => x[Math.floor(i / p.sps)]);
}
export function matched(x: C[], gain = 1): C[] {
  return x.map(([r, i]): C => [gain * r, -gain * i]).reverse();
}
export function convolve(d: C[], h: C[]) {
  return seq(d.length + h.length - 1, (n) => {
    let re = 0,
      im = 0;
    for (
      let j = Math.max(0, n - d.length + 1);
      j <= Math.min(n, h.length - 1);
      j++
    ) {
      const [a, b] = h[j],
        [r, i] = d[n - j];
      re += a * r - b * i;
      im += a * i + b * r;
    }
    return [re, im] as C;
  });
}
function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  };
}
export function disturbance(n: number, kind: Noise, seed: number, iq: boolean) {
  const rand = random(seed);
  const gaussian = () =>
    Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
  let prev = zero;
  return seq(n, (i) => {
    if (kind === "none") return zero;
    const draw =
      kind === "uniform" ? () => Math.sqrt(12) * (rand() - 0.5) : gaussian;
    let v: C = iq ? scale([draw(), draw()], Math.SQRT1_2) : real(draw());
    if (kind === "impulse")
      v = scale(v, (rand() < 0.04 ? 10 : 1) / Math.sqrt(4.96));
    if (kind === "colored" && i)
      v = add(scale(prev, 0.9), scale(v, Math.sqrt(0.19)));
    prev = v;
    return v;
  });
}
export function simulate(p: Config) {
  const x = signal(p),
    M = x.length,
    E = energy(x),
    iq = x.some((c) => Math.abs(c[1]) > 1e-10);
  const h = matched(x, p.gain),
    expected = p.delay + M - 1;
  const size = p.fixed ? 8 : M + Math.max(2 * M, 80, p.delay + 24);
  const clean = seq(size, (i) => scale(x[i - p.delay] ?? zero, p.amplitude));
  const sigma =
    p.noise === "none" ? 0 : Math.sqrt((E / M) * 10 ** (-p.snr / 10));
  const d = p.fixed
    ? [0.2, -0.1, 0.2, 0.8, 2.1, -0.8, -0.1, 0.1].map(real)
    : disturbance(size, p.noise, p.seed, iq).map((v, i) =>
        add(clean[i], scale(v, sigma)),
      );
  const noise = d.map((v, i) => add(v, scale(clean[i], -1)));
  const z = convolve(d, h),
    ideal = convolve(clean, h);
  let peak = M - 1;
  for (let n = M; n < d.length; n++) if (abs(z[n]) > abs(z[peak])) peak = n;
  const estimate = peak - M + 1;
  const outSNR =
    p.fixed || !sigma || !p.amplitude || p.noise === "colored"
      ? null
      : 10 * Math.log10((p.amplitude ** 2 * E) / sigma ** 2);
  return {
    x,
    h,
    M,
    E,
    iq,
    d,
    noise,
    clean,
    z,
    ideal,
    expected,
    peak,
    estimate,
    outSNR,
    sigma,
  };
}
export type Result = ReturnType<typeof simulate>;
export function spectrum(x: C[], N: number) {
  const fft = new FFT(N),
    input = fft.createComplexArray(),
    out = fft.createComplexArray();
  x.forEach(([a, b], i) => {
    input[2 * i] = a;
    input[2 * i + 1] = b;
  });
  fft.transform(out, input);
  return seq(N, (i) => {
    const k = (i + N / 2) % N;
    return Math.hypot(out[2 * k], out[2 * k + 1]);
  });
}
export function autocorrelation(x: C[]) {
  const energyX = energy(x);
  const ac = convolve(x, matched(x)).map((c) => abs(c) / energyX);
  return ac;
}
