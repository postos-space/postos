import { Shell } from "@/components/ui/primitives";
import { Logo, PlatformGlyph, PLATFORM_ORDER } from "@/components/ui/icons";

const COLUMNS = [
  {
    title: "Product",
    links: ["Compose", "Calendar", "Publishing", "Analytics", "Brand voice"],
  },
  { title: "Solutions", links: ["Startups", "Agencies", "Creators", "Enterprise"] },
  { title: "Pricing", links: ["Plans", "For teams", "Compare"] },
  { title: "Resources", links: ["Docs", "Templates", "Changelog", "Blog"] },
  { title: "Company", links: ["About", "Careers", "Security", "Contact"] },
];

const SOCIALS = [
  PLATFORM_ORDER[0],
  PLATFORM_ORDER[1],
  PLATFORM_ORDER[2],
  PLATFORM_ORDER[5],
];

export function Footer() {
  return (
    <footer className="border-t border-line/[0.07] bg-sunken/50 pb-24 pt-14 sm:pb-14">
      <Shell>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2">
              <Logo className="h-[26px] w-[26px]" />
              <span className="text-[18px] font-semibold tracking-tight">
                PostOS
              </span>
            </div>
            <p className="mt-3 max-w-[20rem] text-[13.5px] leading-relaxed text-ink-2">
              The AI social media operating system. One idea in, a whole month
              of content out.
            </p>

            <div className="mt-5 flex items-center gap-2">
              {SOCIALS.map((s) => (
                <a
                  key={s}
                  href="#top"
                  aria-label={s}
                  className="focusable grid h-9 w-9 place-items-center rounded-[10px] border border-line/12 text-ink-3 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  <PlatformGlyph platform={s} className="h-[14px] w-[14px]" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-5">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-ink">
                  {col.title}
                </h3>
                <ul className="mt-3 space-y-2">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a
                        href="#top"
                        className="focusable text-[13px] text-ink-2 transition-colors hover:text-ink"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-ink-3">
            © {new Date().getFullYear()} PostOS. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-[12.5px] text-ink-3">
            {["Privacy", "Terms", "Status", "DPA"].map((l) => (
              <a
                key={l}
                href="#top"
                className="focusable transition-colors hover:text-ink"
              >
                {l}
              </a>
            ))}
          </div>
        </div>
      </Shell>
    </footer>
  );
}
