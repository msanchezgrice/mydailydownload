import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const root = process.cwd();

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8");
}

test("HomeClient and SampleEmail bridge hero, sample card, and pricing CTAs to MAST assessment", () => {
  const home = read("app/HomeClient.tsx");
  assert.match(home, /My Daily Download × My AI Skill Tutor/);
  assert.match(home, /data-testid="cta-sample-section-assessment"/);
  assert.match(home, /placement="home_sample_cta"/);
  assert.match(home, /careerId=\{selectedCareer\}/);
  assert.match(home, /Free Assessment &amp; Guides/);
  assert.match(home, /My AI Skill Tutor/);

  const sampleEmail = read("app/components/SampleEmail.tsx");
  assert.match(sampleEmail, /TrackedMastLink/);
  assert.match(sampleEmail, /data-testid="cta-sample-email-assessment"/);
  assert.match(sampleEmail, /ctaMode = "assessment"/);
  assert.doesNotMatch(sampleEmail, /go Pro →/);

  const terminal = read("app/components/TerminalTyping.tsx");
  assert.match(terminal, /my-daily-download → my-ai-skill-tutor/);
  assert.match(terminal, /Readiness score \+ 30-day plan ready/);
});

test("striking-distance /blog guides are expanded with FAQs, contextual links, and fresh updatedAt", () => {
  const articles = read("app/lib/seoArticles.ts");
  assert.match(articles, /const CONTENT_REFRESH_AT = "2026-12-07"/);

  const expandedSlugs = [
    "best-ai-tools-for-marketers-2026",
    "ai-newsletter-for-marketers",
    "best-ai-tools-for-founders-2026",
    "ai-prompts-for-product-strategy",
    "best-ai-tools-for-product-managers-2026",
    "ai-newsletter-for-product-managers",
  ];

  for (const slug of expandedSlugs) {
    const start = articles.indexOf(`slug: "${slug}"`);
    assert.notEqual(start, -1, `missing guide ${slug}`);
    const next = articles.indexOf("\n  {\n    slug:", start + 1);
    const block = articles.slice(start, next === -1 ? undefined : next);

    assert.match(block, /updatedAt:\s*CONTENT_REFRESH_AT/, `${slug} should use CONTENT_REFRESH_AT`);
    assert.ok(
      (block.match(/question:\s*"/g) ?? []).length >= 4,
      `${slug} should have at least 4 FAQs`,
    );
    assert.ok(
      (block.match(/href:\s*"\/blog\//g) ?? []).length >= 3,
      `${slug} should have at least 3 contextual /blog links`,
    );
    assert.ok(
      block.split(/\s+/).length >= 900,
      `${slug} should have >= 900 words of substantive content`,
    );
  }
});

test("blog article contextual links heading adapts to non-marketing audiences", () => {
  const blogPage = read("app/blog/[slug]/page.tsx");
  assert.match(blogPage, /article\.careerId === "marketing"/);
  assert.match(blogPage, /Related workflows for \$\{article\.audience\.toLowerCase\(\)\}/);
});
