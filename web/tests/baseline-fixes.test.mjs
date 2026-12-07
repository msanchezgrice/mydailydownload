import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = process.cwd();

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8");
}

test("/sample queries each career independently so retired/older verticals are not crowded out", () => {
  const samplePage = read("app/sample/page.tsx");
  assert.match(samplePage, /fetchLatestGuideForCareer/);
  assert.match(samplePage, /careerIds\.map/);
  assert.doesNotMatch(samplePage, /\.limit\(90\)/);
});

test("/onboarding consent checkbox uses a real accessible input bound to its label", () => {
  const onboarding = read("app/onboarding/OnboardingClient.tsx");
  assert.match(onboarding, /htmlFor="agree-newsletter"/);
  assert.match(onboarding, /id="agree-newsletter"/);
  assert.match(onboarding, /type="checkbox"/);
  assert.match(onboarding, /htmlFor="onboarding-email-input"/);
  assert.match(onboarding, /id="onboarding-email-input"/);
});

test("TerminalTyping does not duplicate the final line when finished", () => {
  const terminal = read("app/components/TerminalTyping.tsx");
  const occurrences = terminal.match(/displayedLines\[displayedLines\.length - 1\]/g) ?? [];
  assert.equal(occurrences.length, 0);
  assert.doesNotMatch(terminal, /50\+ sources/);
});

test("next.config permanently redirects www host to apex domain", () => {
  const nextConfig = read("next.config.ts");
  assert.match(nextConfig, /www\.mydailydownload\.com/);
  assert.match(nextConfig, /https:\/\/mydailydownload\.com\/:path\*/);
  assert.match(nextConfig, /permanent:\s*true/);
});

test("outbound MAST CTAs and SEO hubs fire analytics tracking events", () => {
  const tracker = read("app/components/AnalyticsTracker.tsx");
  assert.match(tracker, /trackAnalyticsEvent\("cta_clicked"/);
  assert.match(read("app/HomeClient.tsx"), /TrackedMastLink/);
  assert.match(read("app/ai-for/[career]/page.tsx"), /AnalyticsEventMount/);
  assert.match(read("app/ai-for/[career]/page.tsx"), /eventName="career_hub_viewed"/);
});

test("/ai-for directory page lists all career hubs and is included in sitemap", () => {
  const aiForIndex = read("app/ai-for/page.tsx");
  assert.match(aiForIndex, /careerCategories\.map/);
  assert.match(read("app/sitemap.ts"), /\/ai-for`/);
});
