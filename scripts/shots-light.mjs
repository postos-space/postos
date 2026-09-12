/**
 * Screenshots at explicit scroll offsets, light theme. Dev helper only.
 *   node scripts/shots-light.mjs 0.15 0.4 0.8    (fractions of the page)
 */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = process.env.URL ?? "http://localhost:3947/";
const out = process.env.OUT ?? "/tmp/postly-light";
mkdirSync(out, { recursive: true });

const fractions = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--hide-scrollbars", "--force-color-profile=srgb"],
});
const page = await browser.newPage();
await page.emulateMediaFeatures([
  { name: "prefers-color-scheme", value: "light" },
]);
await page.setViewport({ width: Number(process.env.W ?? 1440), height: Number(process.env.H ?? 900), deviceScaleFactor: 1 });

const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errs.push(m.text());
});

await page.goto(URL, { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const height = await page.evaluate(() => document.body.scrollHeight);
console.log("height", height);

for (const f of fractions) {
  const y = Math.round((height - 900) * f);
  await page.evaluate((yy) => {
    if (window.lenis) window.lenis.scrollTo(yy, { immediate: true, force: true });
    else window.scrollTo({ top: yy, behavior: "instant" });
  }, y);
  await new Promise((r) => setTimeout(r, 1500));
  const name = `${out}/f${String(f).replace(".", "_")}.png`;
  await page.screenshot({ path: name });
  console.log(name);
}

console.log("errors:", errs.slice(0, 8));
await browser.close();
