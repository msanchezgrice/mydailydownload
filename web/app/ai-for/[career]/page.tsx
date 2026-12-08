import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { careerCategories } from "../../lib/careerContent";
import { mastAssessmentUrl } from "../../lib/mastFunnel";
import { getArticlesForCareer } from "../../lib/seoArticles";
import { getSupabaseAdmin } from "../../lib/supabaseServer";
import { AnalyticsEventMount, TrackedMastLink } from "../../components/AnalyticsTracker";

/**
 * /ai-for/[career] — the SEO hub. Server-rendered (SSG + ISR) page that pulls
 * the most recent Mid Level briefing for this career from Supabase `briefings`
 * and renders the REAL, cited items + intro + signup CTA.
 *
 * The hash-routed Vite SPA cannot do this — these pages are the SEO foundation.
 */

export const revalidate = 3600; // ISR: refresh hourly
export const dynamicParams = false; // only the 15 known slugs

const SITE_URL = "https://mydailydownload.com";

// Natural audience plural per career — the category names are mostly field nouns
// ("Marketing", "Sales"), so blindly appending "s" produced "marketings"/"saless".
const AUDIENCE: Record<string, string> = {
  "product-management": "product managers",
  marketing: "marketers",
  sales: "sales teams",
  operations: "operations teams",
  "hr-people": "people teams",
  design: "designers",
  finance: "finance teams",
  engineering: "engineers",
  "data-science": "data scientists",
  "customer-success": "customer success teams",
  "content-creation": "content creators",
  consulting: "consultants",
  legal: "legal teams",
  healthcare: "healthcare professionals",
  entrepreneurship: "founders",
};
function audienceFor(c: { id: string; name: string }): string {
  return AUDIENCE[c.id] ?? c.name.toLowerCase();
}

/* ── shapes pulled from briefings.blocks_json (see backend compile_newsletter) ── */
interface BriefItem {
  headline: string;
  summary?: string;
  description?: string;
  source: string;
  url: string;
  published?: string;
}
interface BriefingBlocks {
  topStory?: BriefItem | null;
  quickHits?: BriefItem[];
  sources?: { name: string; url: string }[];
  dow_theme?: string | null;
  dow_blurb?: string | null;
  date?: string;
}

export function generateStaticParams() {
  return careerCategories.map((c) => ({ career: c.id }));
}

function categoryFor(slug: string) {
  return careerCategories.find((c) => c.id === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ career: string }>;
}): Promise<Metadata> {
  const { career } = await params;
  const cat = categoryFor(career);
  if (!cat) return {};
  const shortTitle = `AI for ${cat.name}`;
  const fullTitle = `${shortTitle} — My Daily Download`;
  const description = `The AI news, tools, and tactics that matter for ${audienceFor(cat)} — personalized, source-cited, every morning. ${cat.description}`;
  const url = `${SITE_URL}/ai-for/${cat.id}`;
  const image = `/brand-assets/og-ai-for-${cat.id}.png`;
  return {
    title: shortTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: "My Daily Download",
      type: "article",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `My Daily Download - AI for ${cat.name}`,
        },
      ],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}

async function fetchLatestBriefing(careerId: string): Promise<{
  blocks: BriefingBlocks | null;
  date: string | null;
}> {
  const sb = getSupabaseAdmin();
  if (!sb) return { blocks: null, date: null };
  try {
    // Prefer Mid Level; fall back to any seniority for this career.
    const { data } = await sb
      .from("briefings")
      .select("blocks_json, date, seniority")
      .eq("career_id", careerId)
      .order("date", { ascending: false })
      .limit(20);
    if (!data || data.length === 0) return { blocks: null, date: null };
    const mid = data.find((r) => r.seniority === "Mid Level");
    const row = mid ?? data[0];
    return {
      blocks: (row.blocks_json as BriefingBlocks) ?? null,
      date: (row.date as string) ?? null,
    };
  } catch {
    return { blocks: null, date: null };
  }
}

function itemBody(it: BriefItem): string {
  return it.summary || it.description || "";
}

function fmtDate(d: string | null): string {
  if (!d) return "";
  try {
    return new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return d;
  }
}

export default async function CareerHubPage({
  params,
}: {
  params: Promise<{ career: string }>;
}) {
  const { career } = await params;
  const cat = categoryFor(career);
  if (!cat) notFound();

  const { blocks, date } = await fetchLatestBriefing(cat.id);
  const seoArticles = getArticlesForCareer(cat.id);
  const assessmentHref = mastAssessmentUrl("career_hub", cat.id);

  const topStory = blocks?.topStory ?? null;
  const quickHits = (blocks?.quickHits ?? []).filter((h) => h && h.headline && h.url);
  const sources = blocks?.sources ?? [];
  const hasRealData = Boolean(topStory && topStory.headline && topStory.url);
  const dowTheme = blocks?.dow_theme;
  const dateLabel = fmtDate(date);

  // JSON-LD: helps the page show up as rich content.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `AI for ${cat.name}`,
    description: `The AI news, tools, and tactics that matter for ${audienceFor(cat)}.`,
    url: `${SITE_URL}/ai-for/${cat.id}`,
    isPartOf: { "@type": "WebSite", name: "My Daily Download", url: SITE_URL },
    ...(hasRealData && topStory
      ? {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: [topStory, ...quickHits].map((it, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: it.headline,
              url: it.url,
            })),
          },
        }
      : {}),
  };

  return (
    <div className="min-h-screen bg-[#0B0C10]">
      <AnalyticsEventMount
        eventName="career_hub_viewed"
        properties={{ page: "career_hub", career_id: cat.id }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Nav */}
      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-[rgba(11,12,16,0.85)] border-b border-white/[0.06]">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 whitespace-nowrap text-sm sm:text-[15px] font-semibold text-[#E6E8EE] hover:text-[#F2A900] transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[#F2A900] shrink-0" aria-hidden />
            My Daily Download
          </Link>
          <TrackedMastLink
            href={assessmentHref}
            placement="career_hub_nav"
            careerId={cat.id}
            data-testid="cta-nav-assessment"
            data-agent-action="start-assessment"
            className="whitespace-nowrap text-xs sm:text-sm font-semibold bg-[#F2A900] text-[#0B0C10] px-3.5 sm:px-5 py-2 rounded-lg hover:bg-[#D49500] transition-colors"
          >
            Get your free AI score
          </TrackedMastLink>
        </div>
      </nav>

      <main>
      <article className="max-w-[760px] mx-auto px-6 pt-16 pb-24">
        {/* Header / intro */}
        <p className="section-label mb-4">AI for {cat.name}</p>
        <h1 className="text-[clamp(32px,5vw,52px)] font-bold text-[#E6E8EE] leading-[1.1] tracking-[-0.02em]">
          AI news that actually matters to {audienceFor(cat)}
        </h1>
        <p className="mt-5 text-lg text-[#8A91A0] leading-relaxed max-w-[620px]">
          {cat.description} Below is the most recent briefing — the real, source-cited
          AI moves shaping {cat.name.toLowerCase()} work right now. Every item links to
          its original source. My Daily Download is now part of My AI Skill Tutor,
          where you can get a free 0-100 AI-readiness score for your role plus a
          skill-gap report — about 2 minutes, no account required.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <TrackedMastLink
            href={assessmentHref}
            placement="career_hub_hero"
            careerId={cat.id}
            data-testid="cta-hub-hero"
            data-agent-action="start-assessment"
            className="px-7 py-3 bg-[#F2A900] text-[#0B0C10] font-semibold rounded-lg hover:bg-[#D49500] hover:-translate-y-0.5 transition-all duration-200"
          >
            Get your free {cat.name} AI score
          </TrackedMastLink>
          <Link
            href={`/sample?career=${cat.id}`}
            className="px-7 py-3 border border-white/[0.08] text-[#E6E8EE] font-medium rounded-lg hover:border-[#F2A900] hover:text-[#F2A900] transition-all duration-200"
          >
            See the full format
          </Link>
        </div>

        {/* Latest briefing */}
        <div className="mt-16 border-t border-white/[0.08] pt-12">
          <div className="flex items-baseline justify-between flex-wrap gap-2 mb-8">
            <h2 className="text-2xl font-semibold text-[#E6E8EE]">
              The latest briefing
            </h2>
            {dateLabel && (
              <span className="text-sm text-[#8A91A0]">
                {dowTheme ? `${dowTheme} · ` : ""}
                {dateLabel}
              </span>
            )}
          </div>

          {hasRealData && topStory ? (
            <>
              {/* Big Story */}
              <div className="mb-10">
                <p className="section-label mb-2">The Big Story</p>
                <h3 className="text-xl font-semibold text-[#E6E8EE] leading-snug">
                  {topStory.headline}
                </h3>
                {itemBody(topStory) && (
                  <p className="mt-2 text-[#8A91A0] leading-relaxed">
                    {itemBody(topStory)}
                  </p>
                )}
                <a
                  href={topStory.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-[#F2A900] text-sm font-medium hover:underline"
                >
                  Source: {topStory.source} ↗
                </a>
              </div>

              {/* Quick Hits */}
              {quickHits.length > 0 && (
                <div>
                  <p className="section-label mb-4">Quick Hits</p>
                  <ul className="space-y-6">
                    {quickHits.map((h, i) => (
                      <li
                        key={i}
                        className="border-l-2 border-white/[0.08] pl-5 hover:border-[#F2A900] transition-colors"
                      >
                        <h4 className="text-[15px] font-semibold text-[#E6E8EE] leading-snug">
                          {h.headline}
                        </h4>
                        {itemBody(h) && (
                          <p className="mt-1 text-sm text-[#8A91A0] leading-relaxed">
                            {itemBody(h)}
                          </p>
                        )}
                        <a
                          href={h.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-2 text-[#F2A900] text-[13px] font-medium hover:underline"
                        >
                          Source: {h.source} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sources roll-up */}
              {sources.length > 0 && (
                <div className="mt-12 pt-8 border-t border-white/[0.08]">
                  <p className="section-label mb-3">All sources cited</p>
                  <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                    {sources.map((s, i) => (
                      <li key={i}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#8A91A0] hover:text-[#F2A900] transition-colors"
                        >
                          {s.name} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div>
              <p className="text-[#8A91A0] leading-relaxed mb-8">
                We&apos;re publishing fresh {cat.name} briefings daily. This guide is
                being refreshed from the latest source-cited briefing archive.
              </p>
              <Link
                href={`/sample?career=${cat.id}`}
                className="inline-block text-[#F2A900] text-sm font-medium hover:underline"
              >
                See the current profession guide →
              </Link>
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 rounded-2xl border border-white/[0.08] bg-[#14171D] p-8 md:p-10 text-center">
          <p className="section-label mb-3">
            My Daily Download is now part of My AI Skill Tutor
          </p>
          <h2 className="text-2xl font-bold text-[#E6E8EE]">
            Get your free {cat.name} AI-readiness score
          </h2>
          <p className="mt-3 text-[#8A91A0] max-w-[460px] mx-auto">
            A free 0-100 AI-readiness score for your role plus a skill-gap report.
            Takes about 2 minutes — no account required.
          </p>
          <TrackedMastLink
            href={assessmentHref}
            placement="career_hub_bottom"
            careerId={cat.id}
            data-testid="cta-hub-bottom"
            data-agent-action="start-assessment"
            className="inline-block mt-6 px-8 py-3.5 bg-[#F2A900] text-[#0B0C10] font-semibold rounded-lg hover:bg-[#D49500] hover:-translate-y-0.5 transition-all duration-200"
          >
            Take the free assessment
          </TrackedMastLink>
        </div>

        {seoArticles.length > 0 && (
          <div className="mt-16 pt-10 border-t border-white/[0.08]">
            <p className="section-label mb-4">Guides for {cat.name}</p>
            <div className="grid gap-4">
              {seoArticles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/blog/${article.slug}`}
                  className="block rounded-lg border border-white/[0.08] bg-[#14171D] p-5 hover:border-[#F2A900] transition-colors"
                >
                  <h2 className="text-lg font-semibold text-[#E6E8EE]">
                    {article.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#8A91A0] leading-relaxed">
                    {article.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Other hubs (internal links for SEO) */}
        <div className="mt-16 pt-10 border-t border-white/[0.08]">
          <p className="section-label mb-4">AI for other roles</p>
          <div className="flex flex-wrap gap-2">
            {careerCategories
              .filter((c) => c.id !== cat.id)
              .map((c) => (
                <Link
                  key={c.id}
                  href={`/ai-for/${c.id}`}
                  className="px-3 py-1.5 rounded-full text-sm border border-white/[0.08] text-[#8A91A0] hover:border-[#F2A900] hover:text-[#F2A900] transition-colors"
                >
                  {c.name}
                </Link>
              ))}
          </div>
        </div>
      </article>
      </main>

      <footer className="border-t border-white/[0.08] py-8 px-6 text-center">
        <p className="text-xs text-[#8A91A0]">
          © {new Date().getUTCFullYear()} My Daily Download ·{" "}
          <Link href="/privacy" className="hover:text-[#F2A900]">
            Privacy
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="hover:text-[#F2A900]">
            Terms
          </Link>
          {" "}
          ·{" "}
          <Link href="/contact" className="hover:text-[#F2A900]">
            Contact
          </Link>
          {" "}
          ·{" "}
          <Link href="/refunds" className="hover:text-[#F2A900]">
            Refunds
          </Link>
        </p>
      </footer>
    </div>
  );
}
