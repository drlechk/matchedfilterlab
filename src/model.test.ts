import { describe, it, expect } from "vitest";
import katex from "katex";
import { chapters } from "./theory";
import {
  initial,
  simulate,
  preset,
  matched,
  autocorrelation,
  signal,
  codes,
  abs,
  spectrum,
  disturbance,
  energy,
  noises,
} from "./model";
describe("matched filter", () => {
  it("reproduces the three-tap record", () => {
    const r = simulate(preset("example"));
    expect(r.E).toBe(6);
    expect(r.h.map((v) => v[0])).toEqual([-1, 2, 1]);
    expect(r.peak).toBe(5);
    expect(r.estimate).toBe(3);
    expect(abs(r.z[5])).toBeCloseTo(5.8);
  });
  it("reverses and conjugates complex coefficients", () => {
    expect(
      matched(
        [
          [1, 2],
          [-1, -3],
        ],
        2,
      ),
    ).toEqual([
      [-2, 6],
      [2, -4],
    ]);
  });
  for (const code of codes)
    it("recovers delay and energy for " + code, () => {
      const p = {
        ...preset(code),
        fixed: false,
        noise: "none" as const,
        delay: 201,
        gain: 2,
        amplitude: 0.75,
      };
      const r = simulate(p);
      expect(r.estimate).toBe(201);
      expect(r.z.length).toBe(r.d.length + r.h.length - 1);
      expect(r.z[r.peak][0]).toBeCloseTo(1.5 * r.E);
      expect(r.z[r.peak][1]).toBeCloseTo(0);
    });
  it("matches sidelobe ratios", () => {
    for (const code of codes.filter((c) => c[0] === "b" || c === "rect")) {
      const x = signal({ ...initial, code, sps: 1 });
      expect(
        Math.max(...autocorrelation(x).slice(x.length)) * x.length,
      ).toBeCloseTo(code === "rect" ? 12 : 1);
    }
  });
  it("generates two full periods with ideal cyclic sidelobes", () => {
    for (const code of ["m31", "m63"] as const) {
      const x = signal({ ...initial, code, sps: 1 }).map((a) => a[0]);
      for (let lag = 1; lag < x.length; lag++)
        expect(x.reduce((s, v, i) => s + v * x[(i + lag) % x.length], 0)).toBe(
          -1,
        );
    }
  });
  it("keeps reference gain and noise independent", () => {
    const r = simulate(initial),
      strong = simulate({ ...initial, gain: 2 });
    expect(r.estimate).toBe(initial.delay);
    expect(r.outSNR).toBeCloseTo(initial.snr + 10 * Math.log10(r.M));
    expect(strong.outSNR).toEqual(r.outSNR);
    expect(strong.d).toEqual(r.d);
    expect(abs(strong.z[r.peak])).toBeCloseTo(2 * abs(r.z[r.peak]));
    expect(simulate({ ...initial, noise: "colored" }).outSNR).toBeNull();
  });
  it("has unit noise power in expectation", () => {
    for (const kind of noises)
      for (const iq of [false, true]) {
        const noise = disturbance(40000, kind, 988, iq);
        expect(
          Math.abs(energy(noise) / noise.length - (kind === "none" ? 0 : 1)),
        ).toBeLessThan(0.08);
      }
  });
  it("satisfies the convolution theorem", () => {
    const r = simulate(preset("lfm")),
      N = 512;
    const [x, h, d, z] = [r.x, r.h, r.d, r.z].map((a) => spectrum(a, N));
    for (let i = 0; i < N; i++) {
      expect(h[i]).toBeCloseTo(x[i], 8);
      expect(z[i]).toBeCloseTo(h[i] * d[i], 8);
    }
  });
  it("typesets the whole guide", () => {
    for (const c of chapters)
      for (const t of c.body)
        if (typeof t === "string")
          expect(
            katex.renderToString(t, { displayMode: true, strict: "error" }),
          ).toContain("katex");
  });
});
