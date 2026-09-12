import { WorkflowProvider } from "@/lib/workflow";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/footer";
import { StepRail } from "@/components/site/stage-strip";
import { Hero } from "@/components/sections/hero";
import { Logos } from "@/components/sections/logos";
import { Problem } from "@/components/sections/problem";
import { Create } from "@/components/sections/create";
import { Adapt } from "@/components/sections/adapt";
import { Plan } from "@/components/sections/plan";
import { Ship } from "@/components/sections/ship";
import { Analyze } from "@/components/sections/analyze";
import { Learn } from "@/components/sections/learn";
import { Cta } from "@/components/sections/cta";
import { Band, Zigzag } from "@/components/ui/band";

export default function Page() {
  return (
    <WorkflowProvider>
      <Nav />

      <main>
        <Hero />

        {/* the cream band carries the whole story */}
        <Band tone="cream">
          <Logos />

        {/* One idea, followed all the way through the system. The stage bar is
            sticky inside this block, so the flow is visible the whole way down
            and releases once the story is over. */}
        <Problem />

        <div className="relative">
          <StepRail />
          <Create />
          <Adapt />
          <Plan />
          <Ship />
          <Analyze />
          <Learn />
        </div>

          {/* the last seam on the page is a zig-zag, not another curve */}
          <Zigzag to="paper" />
        </Band>

        <Cta />
      </main>

      <Footer />
    </WorkflowProvider>
  );
}
