"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { STAGES, type StageId } from "./campaign";
import { startSmoothScroll } from "./gsap";

type Ctx = {
  /** Where the idea currently is in the system. Derived from scroll. */
  stage: StageId;
  /** 0..1 across the whole story (hero excluded). */
  progress: number;
  /** True once the reader has left the hero. */
  inStory: boolean;
  /** The hero demo has produced a campaign (auto after first play). */
  hasCampaign: boolean;
  setHasCampaign: (v: boolean) => void;
};

const WorkflowCtx = createContext<Ctx>({
  stage: "idea",
  progress: 0,
  inStory: false,
  hasCampaign: false,
  setHasCampaign: () => {},
});

/**
 * A single source of truth for "where is the idea right now".
 *
 * Everything reads this instead of keeping its own competing state. Scroll is
 * sampled on rAF and only committed to React when the stage actually changes,
 * so scrolling never triggers a render storm.
 */
export function WorkflowProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<StageId>("idea");
  const [inStory, setInStory] = useState(false);
  const [hasCampaign, setHasCampaign] = useState(false);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);

  // one smooth-scroll instance for the whole page, before any trigger reads it
  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    const ids = STAGES.map((s) => s.section);
    let raf = 0;
    let lastStage: StageId = "idea";
    let lastStory = false;
    // progress is coarse on purpose: 20 steps is plenty for a UI read-out
    let lastStep = -1;

    const read = () => {
      raf = 0;
      const mid = window.innerHeight * 0.42;

      let current: StageId = "idea";
      let firstTop = Infinity;
      let lastBottom = -Infinity;

      ids.forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (i === 0) firstTop = r.top;
        lastBottom = r.bottom;
        if (r.top <= mid && r.bottom > mid) current = STAGES[i].id;
      });

      /* The flow indicator belongs to the flow only: it appears once the first
         chapter is genuinely on screen and leaves before the closing CTA. */
      const story =
        firstTop < window.innerHeight * 0.5 &&
        lastBottom > window.innerHeight * 0.35;
      const span = Math.max(1, lastBottom - firstTop);
      const p = Math.min(1, Math.max(0, (mid - firstTop) / span));

      if (current !== lastStage) {
        lastStage = current;
        setStage(current);
      }
      if (story !== lastStory) {
        lastStory = story;
        setInStory(story);
      }
      const step = Math.round(p * 20);
      if (step !== lastStep) {
        lastStep = step;
        progressRef.current = p;
        setProgress(p);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const value = useMemo(
    () => ({ stage, progress, inStory, hasCampaign, setHasCampaign }),
    [stage, progress, inStory, hasCampaign],
  );

  return <WorkflowCtx.Provider value={value}>{children}</WorkflowCtx.Provider>;
}

export function useWorkflow() {
  return useContext(WorkflowCtx);
}

/** Index of a stage in the flow, for "have we passed it yet" checks. */
export function useStageIndex() {
  const { stage } = useWorkflow();
  return useCallback(
    (id: StageId) => STAGES.findIndex((s) => s.id === id) - STAGES.findIndex((s) => s.id === stage),
    [stage],
  );
}
