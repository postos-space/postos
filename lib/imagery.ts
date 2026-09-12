/**
 * Real photography for the mock posts.
 *
 * The cards are supposed to look like a social feed, and a feed is photographs.
 * These are fixed Unsplash photo ids (not the random endpoint) so a given seed
 * always resolves to the same picture — otherwise every render reshuffles the
 * page and the scroll animations look broken.
 *
 * The subjects are all plausible content for a product launch: workspaces,
 * teams, screens, studios, makers.
 */
const IDS = [
  "photo-1552664730-d307ca884978", // team around a table
  "photo-1531482615713-2afd69097998", // laptop at a desk, side light
  "photo-1517048676732-d65bc937f952", // meeting, notes
  "photo-1522071820081-009f0129c71c", // studio team laughing
  "photo-1519389950473-47ba0277781c", // laptops and screens
  "photo-1600880292203-757bb62b4baf", // handshake / partnership
  "photo-1573164713988-8665fc963095", // woman at monitor
  "photo-1600788886242-5c96aabe3757", // hands on keyboard, close
  "photo-1497366754035-f200968a6e72", // empty office, warm
  "photo-1542744173-8e7e53415bb0", // planning on a whiteboard
  "photo-1553877522-43269d4ea984", // camera on a tripod, studio
  "photo-1626785774573-4b799315345d", // phone shooting content
  "photo-1611162617213-7d7a39e9b1d7", // ring light and phone
  "photo-1556761175-b413da4baf72", // office chat
  "photo-1517245386807-bb43f82c33c4", // desk from above, coffee
  "photo-1454165804606-c3d57bc86b40", // charts on paper
  "photo-1531973576160-7125cd663d86", // designer sketching
  "photo-1521737604893-d14cc237f11d", // team standing meeting
] as const;

export type PhotoFit = "cover";

/** A stable, cache-friendly URL for one of the photos above. */
export function photoUrl(seed: number, width = 480): string {
  const id = IDS[Math.abs(Math.floor(seed)) % IDS.length];
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&q=72&w=${width}`;
}

export const PHOTO_COUNT = IDS.length;
