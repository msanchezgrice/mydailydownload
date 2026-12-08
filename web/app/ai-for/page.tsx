import Link from "next/link";
import type { Metadata } from "next";
import { careerCategories } from "../lib/careerContent";
import { mastAssessmentUrl } from "../lib/mastFunnel";
import { TrackedMastLink } from "../components/AnalyticsTracker";

const SITE_URL = "https://mydailydownload.com";

export const metadata: Metadata = {
  title: "AI guides by career",
  description:
    "Browse personalized, source-cited AI news briefings and career guides across 15 professions.",
  alternates: { canonical: `${SITE_URL}/ai-for` },
};

export default function AiForIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "AI guides by career",
    description:
      "Personalized, source-cited AI briefings across 15 career verticals.",
    url: `${SITE_URL}/ai-for`,
    isPartOf: { "@type": "WebSite", name: "My Daily Download", url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: careerCategories.map((cat, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `AI for ${cat.name}`,
        url: `${SITE_URL}/ai-for/${cat.id}`,
      })),
    },
  };

  return (
    <div className="min-h-screen bg-[#0B0C10]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-[rgba(11,12,16,0.85)] border-b border-white/[0.06]">
        <div className="max-w-[1080px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 whitespace-nowrap text-sm sm:text-[15px] font-semibold text-[#E6E8EE] hover:text-[#F2A900] transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[#F2A900] shrink-0" aria-hidden />
            My Daily Download
          </Link>
          <TrackedMastLink
            href={mastAssessmentUrl("career_hub")}
            placement="ai_for_index_nav"
            data-testid="cta-nav-assessment"
            data-agent-action="start-assessment"
            className="whitespace-nowrap text-xs sm:text-sm font-semibold bg-[#F2A900] text-[#0B0C10] px-3.5 sm:px-5 py-2 rounded-lg hover:bg-[#D49500] transition-colors"
          >
            Get your free AI score
          </TrackedMastLink>
        </div>
      </nav>

      <main className="max-w-[1080px] mx-auto px-6 pt-16 pb-24">
        <p className="section-label mb-4">15 Career Verticals</p>
        <div className="max-w-[760px]">
          <h1 className="text-[clamp(34px,6vw,58px)] font-bold text-[#E6E8EE] leading-[1.08]">
            AI briefings tailored to your profession
          </h1>
          <p className="mt-5 text-lg text-[#8A91A0] leading-relaxed">
            Explore source-cited AI moves, tools, and practical playbooks built
            for your role. Every item links directly to its primary source.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {careerCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/ai-for/${cat.id}`}
              className="border border-white/[0.08] bg-[#14171D] rounded-xl p-6 hover:border-[#F2A900] transition-colors block"
            >
              <h2 className="text-lg font-semibold text-[#E6E8EE]">
                AI for {cat.name}
              </h2>
              <p className="mt-2 text-sm text-[#8A91A0] leading-relaxed">
                {cat.description}
              </p>
              <span className="inline-block mt-4 text-sm font-semibold text-[#F2A900]">
                View latest briefing →
              </span>
            </Link>
          ))}
        </div>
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
          </Link>{" "}
          ·{" "}
          <Link href="/contact" className="hover:text-[#F2A900]">
            Contact
          </Link>{" "}
          ·{" "}
          <Link href="/refunds" className="hover:text-[#F2A900]">
            Refunds
          </Link>
        </p>
      </footer>
    </div>
  );
}
