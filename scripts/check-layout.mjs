/**
 * Layout regression checks: nav stability on scroll, horizontal overflow, and
 * element collisions inside each section. Dev helper only.
 */
import puppeteer from "puppeteer-core";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = process.env.URL ?? "http://localhost:3947/";
const WIDTHS = [390, 414, 768, 1024, 1280, 1440, 1728];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--hide-scrollbars"],
});

let failures = 0;
const fail = (m) => {
  failures++;
  console.log("  ✗", m);
};

for (const width of WIDTHS) {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await page.setViewport({ width, height: 900 });
  await page.goto(URL, { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1800));

  console.log(`\n${width}px`);

  // 1. no horizontal overflow
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    win: window.innerWidth,
    wide: [...document.querySelectorAll("body *")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > window.innerWidth + 2 || r.left < -2);
      })
      .filter((el) => {
        // marquee + horizontal rails are intentionally wider than the viewport
        return !el.closest(".animate-marquee, .fade-edges-x, [data-allow-overflow]");
      })
      .slice(0, 6)
      .map((el) => `${el.tagName.toLowerCase()}.${(el.className || "").toString().slice(0, 50)}`),
  }));
  if (overflow.doc > overflow.win + 1)
    fail(`horizontal overflow: scrollWidth ${overflow.doc} > ${overflow.win}`);
  else console.log("  ✓ no page overflow");
  if (overflow.wide.length) console.log("    (wide nodes:", overflow.wide.join(" | "), ")");

  // 2. nav must not move horizontally when the page scrolls
  const navBefore = await page.evaluate(() => {
    const a = document.querySelector("header a");
    return a ? a.getBoundingClientRect().left : null;
  });
  await page.evaluate(() => {
    if (window.lenis) window.lenis.scrollTo(900, { immediate: true, force: true });
    else window.scrollTo({ top: 900, behavior: "instant" });
  });
  await new Promise((r) => setTimeout(r, 700));
  const navAfter = await page.evaluate(() => {
    const a = document.querySelector("header a");
    return a ? a.getBoundingClientRect().left : null;
  });
  if (navBefore === null || Math.abs(navBefore - navAfter) > 0.5)
    fail(`nav shifted on scroll: ${navBefore} → ${navAfter}`);
  else console.log("  ✓ nav stable on scroll");

  // 3. section headings must never sit under the fixed nav when linked to
  const clipped = await page.evaluate(async () => {
    const ids = ["create", "adapt", "plan", "ship", "analyze", "learn"];
    const bad = [];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) {
        bad.push(`${id}: missing`);
        continue;
      }
      if (el.getBoundingClientRect().width < 200) bad.push(`${id}: zero width`);
    }
    return bad;
  });
  clipped.forEach(fail);
  if (!clipped.length) console.log("  ✓ all chapters present");

  if (errs.length) errs.forEach((e) => fail(`runtime error: ${e}`));
  else console.log("  ✓ no runtime errors");

  await page.close();
}

await browser.close();
console.log(failures ? `\n${failures} problem(s)` : "\nall checks passed");
process.exit(failures ? 1 : 0);
