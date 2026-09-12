import type { PlatformKey } from "@/components/ui/icons";

/* ------------------------------------------------------------------ *
 * ONE campaign, consumed by every section.
 *
 * The story only feels like a real system if the thing created in the
 * hero is the same thing that gets adapted, planned, scheduled,
 * published and measured further down the page. Nothing on this page
 * invents its own data.
 * ------------------------------------------------------------------ */

export type StageId =
  | "idea"
  | "understand"
  | "create"
  | "adapt"
  | "plan"
  | "schedule"
  | "publish"
  | "analyze"
  | "learn";

export const STAGES: Array<{
  id: StageId;
  label: string;
  sub: string;
  icon: "spark" | "grid" | "calendar" | "send" | "chart" | "loop";
  section: string;
}> = [
  { id: "create", label: "Create", sub: "with AI", icon: "spark", section: "create" },
  { id: "adapt", label: "Adapt", sub: "per platform", icon: "grid", section: "adapt" },
  { id: "plan", label: "Plan", sub: "your month", icon: "calendar", section: "plan" },
  { id: "publish", label: "Ship", sub: "everywhere", icon: "send", section: "ship" },
  { id: "analyze", label: "Analyze", sub: "what works", icon: "chart", section: "analyze" },
  { id: "learn", label: "Grow", sub: "every month", icon: "loop", section: "learn" },
];

export type Post = {
  id: string;
  platform: PlatformKey;
  /** what the platform calls this shape of content */
  kind: string;
  /** the pillar it belongs to */
  pillar: "Product" | "Education" | "Behind the scenes";
  /** short label used on cards and calendar chips */
  title: string;
  /** the written post */
  body: string;
  tail?: string;
  /** how PostOS adapted it for this platform */
  strategy: string;
  ratio: "1:1" | "4:5" | "16:9" | "9:16";
  art: number;
  shape: "circle" | "arc" | "bars" | "column" | "grid";
  video?: boolean;
  /** schedule */
  day: number;
  weekday: string;
  time: string;
  bestTime?: boolean;
  status: "draft" | "approved" | "scheduled" | "published";
  /** results, once it has run */
  reach: string;
  engagement: string;
  lift?: string;
};

export const CAMPAIGN = {
  name: "Aurora AI Launch",
  goal: "Increase awareness and signups",
  audience: "Tech founders and builders",
  duration: "3 weeks",
  month: "October 2025",
  launchDay: 13,
  owner: "Maya Rao",
  platforms: ["instagram", "linkedin", "x", "tiktok", "youtube", "facebook"] as PlatformKey[],
  pillars: ["Product", "Education", "Behind the scenes"] as const,
  totals: { posts: 18, assets: 11, platforms: 6, days: 21 },
  runtime: "17.9s",
};

/** The five posts the story follows end to end. */
export const POSTS: Post[] = [
  {
    id: "ig-launch",
    platform: "instagram",
    kind: "Carousel",
    pillar: "Product",
    title: "A new era for builders",
    body:
      "We kept wishing this tool existed. So we built it.\n\nMeet Aurora AI — your launch, planned in a morning.",
    tail: "#buildinpublic #ai #startups",
    strategy: "Visual first, emotional caption, 6 slides",
    ratio: "4:5",
    art: 4,
    shape: "circle",
    day: 13,
    weekday: "Mon",
    time: "10:00 AM",
    bestTime: true,
    status: "published",
    reach: "62K impressions",
    engagement: "4.2K likes",
    lift: "+96%",
  },
  {
    id: "li-story",
    platform: "linkedin",
    kind: "Post",
    pillar: "Education",
    title: "Turning ideas into real-world impact",
    body:
      "Launch prep used to take our team three weeks. Last month it took three hours.\n\nNot because we hired more people — because we stopped doing the same work seven times.",
    tail: "Here's exactly what changed ↓",
    strategy: "Professional insight, proof in the first line",
    ratio: "16:9",
    art: 14,
    shape: "arc",
    day: 14,
    weekday: "Tue",
    time: "9:00 AM",
    bestTime: true,
    status: "published",
    reach: "24K impressions",
    engagement: "1.2K reactions",
    lift: "+184%",
  },
  {
    id: "x-thread",
    platform: "x",
    kind: "Thread",
    pillar: "Education",
    title: "Same idea. Different angle.",
    body:
      "We just shipped Aurora AI.\n\nIt turns one idea into a month of content — written for every platform, scheduled at the right time.\n\nHere's the whole build 🧵",
    tail: "1/5",
    strategy: "Short, punchy, threaded",
    ratio: "16:9",
    art: 22,
    shape: "column",
    day: 14,
    weekday: "Tue",
    time: "6:00 PM",
    status: "published",
    reach: "8.2K engagements",
    engagement: "412 reposts",
    lift: "+71%",
  },
  {
    id: "tt-hook",
    platform: "tiktok",
    kind: "Short",
    pillar: "Behind the scenes",
    title: "POV: your launch plans itself",
    body: "POV: your launch plans itself.\n\n3 hours of work → 22 posts. no cap 🫡",
    tail: "original sound — aurora labs",
    strategy: "Hook inside the first second",
    ratio: "9:16",
    art: 31,
    shape: "bars",
    video: true,
    day: 16,
    weekday: "Thu",
    time: "7:00 PM",
    status: "scheduled",
    reach: "112K views",
    engagement: "1.2K shares",
  },
  {
    id: "yt-walkthrough",
    platform: "youtube",
    kind: "Long-form",
    pillar: "Product",
    title: "Inside Aurora AI — full walkthrough",
    body:
      "Inside Aurora AI — how we launch a product in one morning.\n\nFull walkthrough, start to finish.",
    tail: "8:24",
    strategy: "Searchable title, long-form payoff",
    ratio: "16:9",
    art: 38,
    shape: "arc",
    video: true,
    day: 17,
    weekday: "Fri",
    time: "4:00 PM",
    status: "scheduled",
    reach: "42K views",
    engagement: "61% watch time",
  },
];

/** The brief PostOS derives before it writes anything. */
export const BRIEF = [
  { label: "Goal", value: "A new product launch", icon: "trend" as const },
  { label: "Audience", value: "Tech founders and builders", icon: "brand" as const },
  { label: "Duration", value: "3 weeks · 18 posts", icon: "clock" as const },
  { label: "Platforms", value: "Instagram, LinkedIn, X, TikTok, YouTube", icon: "grid" as const },
  { label: "Content pillars", value: "Product · Education · Behind the scenes", icon: "layers" as const },
];

/** The manual version of the same campaign — the problem section. */
export const MANUAL_TASKS = [
  { label: "Write for Instagram", platform: "instagram" as PlatformKey, cost: "25m" },
  { label: "Rewrite for LinkedIn", platform: "linkedin" as PlatformKey, cost: "20m" },
  { label: "Shorten for X", platform: "x" as PlatformKey, cost: "15m" },
  { label: "Create a video for TikTok", platform: "tiktok" as PlatformKey, cost: "35m" },
  { label: "Design a thumbnail", platform: "youtube" as PlatformKey, cost: "20m" },
  { label: "Resize for Facebook", platform: "facebook" as PlatformKey, cost: "15m" },
  { label: "Schedule everywhere", platform: "threads" as PlatformKey, cost: "40m" },
];

/** The month PostOS plans, week by week. */
export type CalEntry = {
  day: number;
  platform: PlatformKey;
  title: string;
  pillar: string;
  launch?: boolean;
};

export const CALENDAR: CalEntry[] = [
  // week 1 — tease
  { day: 2, platform: "linkedin", title: "Why we rebuilt", pillar: "Education" },
  { day: 3, platform: "instagram", title: "Studio teaser", pillar: "Behind the scenes" },
  { day: 6, platform: "x", title: "The repetition problem", pillar: "Education" },
  // week 2 — reveal
  { day: 7, platform: "tiktok", title: "Hook test", pillar: "Behind the scenes" },
  { day: 9, platform: "instagram", title: "How it works", pillar: "Product" },
  { day: 10, platform: "linkedin", title: "Founder story", pillar: "Education" },
  { day: 13, platform: "instagram", title: "Launch day", pillar: "Product", launch: true },
  { day: 13, platform: "x", title: "Launch thread", pillar: "Product", launch: true },
  // week 3 — proof
  { day: 14, platform: "youtube", title: "Walkthrough", pillar: "Product" },
  { day: 15, platform: "linkedin", title: "Launch retro", pillar: "Education" },
  { day: 16, platform: "tiktok", title: "Behind the scenes", pillar: "Behind the scenes" },
  { day: 17, platform: "instagram", title: "Customer story", pillar: "Education" },
  { day: 20, platform: "linkedin", title: "Webinar invite", pillar: "Product" },
  // week 4 — recap
  { day: 23, platform: "x", title: "Metrics we watched", pillar: "Education" },
  { day: 24, platform: "threads", title: "Community Q&A", pillar: "Behind the scenes" },
  { day: 27, platform: "instagram", title: "Weekly recap", pillar: "Education" },
  { day: 28, platform: "youtube", title: "Shorts cut", pillar: "Product" },
  { day: 30, platform: "linkedin", title: "October recap", pillar: "Education" },
];

/** Which calendar week a day belongs to — drives the week-by-week fill. */
export const weekOf = (day: number) => Math.min(3, Math.floor((day + 2) / 7));

export const INSIGHTS = [
  {
    metric: "2.4×",
    text: "Educational content is outperforming promotional content by 2.4×.",
    action: "Shift November to 60% educational",
  },
  {
    metric: "9–11 AM",
    text: "Your audience is most active between 9 and 11 in the morning.",
    action: "Move Tue & Thu posts into that window",
  },
  {
    metric: "+38%",
    text: "Founder-led posts generated 38% more engagement than brand posts.",
    action: "Add one founder post per week",
  },
];

/** What the loop changes for the next campaign. */
export const LEARNED = [
  { label: "Educational content", from: "20%", to: "35%" },
  { label: "Posting window", from: "all day", to: "9–11 AM" },
  { label: "Founder-led posts", from: "0 / week", to: "1 / week" },
];

/**
 * Thirty days of post engagement, in thousands — the series the Analyze chart
 * draws. Shaped like a real launch month: a slow warm-up, the launch-week
 * climb, a peak just after the proof posts, then a settled plateau above where
 * it started.
 */
export const ENGAGEMENT = [
  1.2, 1.6, 2.4, 3.1, 3.6, 3.4, 2.9, 2.6, 3.2, 4.4, 5.6, 6.2, 7.4, 8.8, 9.6,
  10.2, 10.1, 9.4, 9.9, 11.2, 12.4, 13.1, 12.6, 11.4, 9.8, 8.6, 8.1, 8.8, 9.4,
  10.6,
];

/** The four headline metrics, each with its own trend line. */
export const METRICS: Array<{
  label: string;
  value: string;
  delta: string;
  tone: "accent" | "peach" | "mint" | "ink";
  series: number[];
}> = [
  {
    label: "Impressions",
    value: "128.4K",
    delta: "+62%",
    tone: "accent",
    series: [12, 14, 19, 17, 24, 31, 29, 38, 46, 52, 61, 58, 72, 84],
  },
  {
    label: "Video views",
    value: "154K",
    delta: "+38%",
    tone: "peach",
    series: [30, 26, 34, 48, 41, 52, 74, 66, 58, 71, 88, 79, 92, 96],
  },
  {
    label: "Followers",
    value: "4,144",
    delta: "+12%",
    tone: "mint",
    series: [40, 42, 44, 43, 48, 52, 55, 54, 60, 66, 69, 74, 79, 86],
  },
  {
    label: "Saves",
    value: "9,820",
    delta: "+96%",
    tone: "ink",
    series: [8, 11, 10, 16, 22, 19, 28, 34, 44, 40, 56, 68, 74, 91],
  },
];
