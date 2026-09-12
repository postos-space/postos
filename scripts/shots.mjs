/**
 * Scroll-position screenshots. Dev helper only.
 *   node scripts/shots.mjs [dark]
 */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = process.env.URL ?? "http://localhost:3947/";
const dark = process.argv.includes("dark");
const out = `/tmp/postly-shots${dark ? "-dark" : ""}`;
mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--force-device-scale-factor=1", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

if (dark) {
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("postly-theme", "dark");
  });
}

await page.goto(URL, { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const height = await page.evaluate(() => document.body.scrollHeight);
console.log("page height:", height);

// smooth-scroll is on; jump with scrollTo({behavior:'instant'}) then settle
const stops = Number(process.env.STOPS ?? 26);
for (let i = 0; i < stops; i++) {
  const y = Math.round((height - 900) * (i / (stops - 1)));
  await page.evaluate((yy) => {
    window.scrollTo({ top: yy, behavior: "instant" });
  }, y);
  await new Promise((r) => setTimeout(r, 1400));
  const name = `${out}/${String(i).padStart(2, "0")}-${y}.png`;
  await page.screenshot({ path: name });
  console.log(name);
}

const errors = await page.evaluate(() => window.__errs ?? []);
console.log("errors:", errors);
await browser.close();
