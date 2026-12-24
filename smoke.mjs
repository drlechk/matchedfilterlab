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
    await page.evaluate(() => document.fonts.ready);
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
  await download(page.locator(".title button"), ".csv");
  await page.locator(".zoom").click();
  await page.setViewportSize({ width: 1280, height: 800 });
  await inspect("zoom");
  await page.locator(".zoom").click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  const waveform = page.locator("select").first();
  const tab = (i) => page.locator("nav button").nth(i).click();
  await waveform.selectOption("example");
  await tab(1);
  await page.getByText("z(5) = 5,8", { exact: true }).waitFor();
  await inspect("example");
  await page.locator('button[aria-label="+1"]').click();
  assert.match(await page.innerText(".controls"), /z\(6\)/);
  await waveform.selectOption("lfm");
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
  }
  await page.locator(".mobile").click();
  await waveform.selectOption("custom");
  await page.locator("aside input[type=text]").fill("+-++");
  await inspect("custom");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
