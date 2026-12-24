import { chromium } from "playwright-core";
import { resolve, join } from "node:path";
import { mkdtemp, readFile, copyFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const dir = await mkdtemp(join(tmpdir(), "matched-"));
const version = JSON.parse(await readFile("package.json", "utf8")).version;
const file = "MatchedFilterLab-v" + version + ".html";
await copyFile(join("dist", file), join(dir, file));
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const ctx = await browser.newContext({
    offline: true,
    viewport: { width: 1440, height: 1000 },
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("request", (req) => {
    if (!/^(data:|file:|blob:)/.test(req.url())) errors.push(req.url());
  });
  page.setDefaultTimeout(4500);
  async function inspect(name) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
    if (process.env.SHOTS)
      await page.screenshot({
        path: join(tmpdir(), "mf-" + name + ".png"),
        fullPage: true,
      });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
    assert.doesNotMatch(await page.innerText("body"), /NaN|undefined|Infinity/);
  }
  await page.goto(pathToFileURL(resolve("dist/index.html")).href);
  await page.waitForSelector("h1");
  await inspect("home");
  assert.equal(await page.locator(".capture").count(), 0);
  assert.equal(await page.locator("[download]").getAttribute("download"), file);
  assert.deepEqual(
    await readFile(join("dist", file)),
    await readFile("dist/run.html"),
  );
  await page.setViewportSize({ width: 375, height: 812 });
  await inspect("home-mobile");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(pathToFileURL(join(dir, file)).href);
  await page.waitForSelector("h1");
  await inspect("lab");
  const graph = page.locator(".signal-flow");
  assert.ok(await graph.locator(".flow-wide").isVisible());
  assert.match(await graph.innerText(), /Barker 13 · M = 78/);
  const delay = page.locator('aside input[aria-label="Verzögerung L"]');
  await delay.press("ArrowRight");
  assert.match(await graph.innerText(), /x\(n − 57\)/);
  await delay.press("ArrowLeft");
  async function checkSignalPositions() {
    const positions = () =>
      page
        .locator(".stack .plot")
        .evaluateAll((plots) =>
          plots.map(
            (plot) => plot.getBoundingClientRect().top + window.scrollY,
          ),
        );
    const start = await positions();
    assert.equal(start.length, 3);
    const snr = page.locator('aside input[aria-label^="SNR"]');
    const echo = page.locator('aside input[aria-label^="Echo"]');
    const message = page.locator(".signal-status");
    for (const [slider, key, pattern] of [
      [snr, "Home", /ΔL = 66/],
      [echo, "Home", /Kein Echo|No echo/],
      [echo, "End", /ΔL = 66/],
      [snr, "End", /ΔL = 0/],
    ]) {
      await slider.press(key);
      assert.match(await message.innerText(), pattern);
      assert.deepEqual(
        await positions(),
        start,
        "Signal plots moved after a status change",
      );
    }
    await page.locator("aside .heading .omit").click();
  }
  await checkSignalPositions();
  assert.equal(
    await page.getAttribute("a.brand", "href"),
    "https://drlechk.github.io/matchedfilterlab/",
  );
  const chips = page.locator(".codeword span");
  const barker = [..."+++++--++-+-+"].map((sign) =>
    sign === "+" ? "+1" : "−1",
  );
  assert.deepEqual(await chips.allTextContents(), barker);
  await page.locator(".codeword.aligned").waitFor();
  const wordToggle = page.getByRole("switch", { name: "Codewort" });
  await wordToggle.click();
  assert.equal(await chips.count(), 0);
  await wordToggle.click();
  async function download(locator, ext) {
    const [item] = await Promise.all([
      page.waitForEvent("download"),
      locator.click(),
    ]);
    assert.ok(item.suggestedFilename().endsWith(ext));
    const bytes = await readFile(await item.path());
    assert.ok(bytes.length > 1000);
    if (ext === ".png" && process.env.SHOTS)
      await item.saveAs(
        join(
          tmpdir(),
          "mf-" +
            ((await page.locator("dialog").isVisible()) ? "formula" : "chart") +
            ".png",
        ),
      );
    if (ext === ".png")
      assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
  }
  await download(page.locator(".stack .capture").last(), ".png");
  await download(page.locator(".stack .panel:has(.codeword) .capture"), ".png");
  await download(page.locator(".title button"), ".csv");
  await page.locator(".zoom").click();
  await page.setViewportSize({ width: 1280, height: 800 });
  await inspect("zoom");
  assert.deepEqual(await chips.allTextContents(), barker);
  await page.locator(".zoom").click();
  await page.setViewportSize({ width: 375, height: 812 });
  await inspect("word-mobile");
  assert.ok(await graph.locator(".flow-compact").isVisible());
  assert.deepEqual(await chips.allTextContents(), barker);
  await page.locator(".mobile").click();
  await checkSignalPositions();
  await page.locator(".language").click();
  await checkSignalPositions();
  await page.locator(".language").click();
  await page.locator(".mobile").click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  const waveform = page.locator("select").first();
  const tab = (i) => page.locator("nav button").nth(i).click();
  await tab(1);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".plot svg")].every(
      (el) => el.viewBox.baseVal.width === el.clientWidth,
    ),
  );
  await inspect("overview");
  assert.match(await graph.innerText(), /x\(n − 56\)/);
  assert.match(await graph.innerText(), /x\*\(77 − ℓ\)/);
  assert.deepEqual(await chips.allTextContents(), barker);
  await graph.locator("button[aria-expanded]").click();
  assert.equal(await graph.locator("svg[role=img]").count(), 0);
  await graph.locator("button[aria-expanded]").click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await tab(0);
  await waveform.selectOption("m63");
  assert.equal(await chips.count(), 63);
  await waveform.selectOption("frank");
  assert.equal(await chips.nth(9).textContent(), "45°");
  await waveform.selectOption("lfm");
  assert.equal(await chips.count(), 0);
  await waveform.selectOption("example");
  assert.deepEqual(await chips.allTextContents(), ["+1", "+2", "−1"]);
  await tab(1);
  assert.match(await graph.innerText(), /x\(n − 3\)/);
  assert.match(await graph.innerText(), /x\*\(2 − ℓ\)/);
  assert.equal(
    await page
      .locator(".conv-tx [data-samples]")
      .first()
      .getAttribute("data-samples"),
    "4",
  );
  assert.equal(
    await page
      .locator(".conv-rx [data-samples]")
      .first()
      .getAttribute("data-samples"),
    "8",
  );
  await download(graph.locator(".capture"), ".png");
  const result = page.locator(".convolution-output");
  const curve = result.locator("[data-samples]").first();
  const play = page.locator(".controls .primary");
  const steps = page.locator(".controls input");
  assert.equal(await curve.count(), 0);
  assert.ok(await steps.isDisabled());
  await result.locator("svg[role=img]").hover();
  assert.equal(await result.locator(".tooltip").count(), 0);
  await inspect("ready");
  await play.click();
  await result.locator('[data-samples="2"]').waitFor();
  await play.click();
  assert.equal(await play.innerText(), "Weiter");
  assert.ok(Number(await curve.getAttribute("data-samples")) < 6);
  await page
    .locator(".controls button")
    .filter({ hasText: "Sollpeak" })
    .click();
  assert.equal(await curve.getAttribute("data-samples"), "6");
  await result.getByText("z(5) = 5,8", { exact: true }).waitFor();
  await inspect("example");
  await page.locator('button[aria-label="+1"]').click();
  assert.match(await page.innerText(".controls"), /z\(6\)/);
  await page.locator(".controls select").selectOption("4");
  await play.click();
  await result.locator('[data-samples="10"]').waitFor();
  await page.getByText("Wiederholen", { exact: true }).waitFor();
  await page.locator('.controls [title="Zum Anfang"]').click();
  assert.equal(await curve.count(), 0);
  await play.click();
  await waveform.selectOption("lfm");
  assert.equal(await curve.count(), 0);
  await page.locator("aside select").last().selectOption("colored");
  await inspect("chirp");
  await tab(2);
  await inspect("spectra");
  await tab(3);
  await inspect("codes");
  await page.locator(".tools button").last().click();
  await page.locator(".language").click();
  assert.equal(await page.getAttribute("html", "lang"), "en");
  assert.equal(await page.getAttribute("html", "data-theme"), "light");
  await page.getByRole("button", { name: "Theory", exact: true }).click();
  for (const b of await page.locator(".contents button").all()) await b.click();
  await inspect("theory");
  await download(page.locator("article .capture"), ".png");
  await page.keyboard.press("Escape");
  await tab(0);
  await inspect("light");
  await page.setViewportSize({ width: 375, height: 812 });
  for (let i = 0; i < 4; i++) {
    await tab(i);
    await inspect("mobile" + i);
    if (i === 1) {
      assert.ok(await graph.locator(".flow-compact").isVisible());
      assert.ok(!(await graph.locator(".flow-wide").isVisible()));
      assert.match(await graph.innerText(), /Colored/);
    }
  }
  await page.locator(".mobile").click();
  await waveform.selectOption("custom");
  await page.locator("aside input[type=text]").fill("+-++");
  await tab(0);
  assert.deepEqual(await chips.allTextContents(), ["+1", "−1", "+1", "+1"]);
  await inspect("custom");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
