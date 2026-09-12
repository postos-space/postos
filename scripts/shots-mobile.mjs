/** Mobile-width screenshots. Dev helper only. */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = process.env.URL ?? "http://localhost:3947/";
const out = process.env.OUT ?? "/tmp/postly-mobile";
mkdirSync(out, { recursive: true });

const fractions = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--hide-scrollbars"],
});
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
await page.setViewport({ width: 414, height: 896, deviceScaleFactor: 1, isMobile: true, hasTouch: true });

const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
await page.goto(URL, { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const height = await page.evaluate(() => document.body.scrollHeight);
const width = await page.evaluate(() => document.documentElement.scrollWidth);
console.log("height", height, "scrollWidth", width, "(overflow:", width > 414, ")");

for (const f of fractions) {
  const y = Math.round((height - 896) * f);
  await page.evaluate((yy) => {
    if (window.lenis) window.lenis.scrollTo(yy, { immediate: true, force: true });
    else window.scrollTo({ top: yy, behavior: "instant" });
  }, y);
  await new Promise((r) => setTimeout(r, 1400));
  const name = `${out}/m${String(f).replace(".", "_")}.png`;
  await page.screenshot({ path: name });
  console.log(name);
}
console.log("errors:", errs.slice(0, 5));
await browser.close();
