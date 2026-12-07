import type { Metadata } from "next";
import { careerCategories, type CareerId } from "../lib/careerContent";
import { getSupabaseAdmin } from "../lib/supabaseServer";
import SampleGuideClient, {
  type BriefingGuide,
  type BriefingGuideItem,
} from "./SampleGuideClient";

const SITE_URL = "https://mydailydownload.com";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sample AI briefing format",
  description:
    "Preview how My Daily Download turns source-cited AI news into a role-specific daily briefing.",
  alternates: { canonical: `${SITE_URL}/sample` },
};

interface BriefingBlocks {
  topStory?: BriefingGuideItem | null;
  quickHits?: BriefingGuideItem[];
  sources?: { name: string; url: string }[];
  dow_theme?: string | null;
  dow_blurb?: string | null;
}

const careerIds = careerCategories.map((career) => career.id) as CareerId[];

function normalizeCareer(value: string | string[] | undefined): CareerId {
  const raw = Array.isArray(value) ? value[0] : value;
  return careerIds.includes(raw as CareerId)
    ? (raw as CareerId)
    : "product-management";
}

function cleanItem(
  item: BriefingGuideItem | null | undefined
): BriefingGuideItem | null {
  if (!item?.headline || !item.url) return null;
  return {
    headline: item.headline,
    summary: item.summary || item.description || "",
    description: item.description || item.summary || "",
    source: item.source || "Source",
    url: item.url,
    published: item.published || "",
  };
}

function guideFromRow(row: {
  career_id: string;
  date: string | null;
  blocks_json: BriefingBlocks | null;
}): BriefingGuide | null {
  const category = careerCategories.find((career) => career.id === row.career_id);
  const blocks = row.blocks_json;
  if (!category || !blocks) return null;

  const topStory = cleanItem(blocks.topStory);
  if (!topStory) return null;

  const quickHits = (blocks.quickHits ?? [])
    .map(cleanItem)
    .filter((item): item is BriefingGuideItem => Boolean(item));
  const sourceMap = new Map<string, { name: string; url: string }>();

  for (const item of [topStory, ...quickHits]) {
    sourceMap.set(item.url, { name: item.source, url: item.url });
  }
  for (const source of blocks.sources ?? []) {
    if (source?.url) sourceMap.set(source.url, source);
  }

  return {
    careerId: category.id as CareerId,
    careerName: category.name,
    date: row.date,
    dowTheme: blocks.dow_theme ?? null,
    dowBlurb: blocks.dow_blurb ?? null,
    topStory,
    quickHits,
    sources: Array.from(sourceMap.values()),
  };
}

async function fetchLatestGuideForCareer(
  sb: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  careerId: CareerId
): Promise<BriefingGuide | null> {
  const { data } = await sb
    .from("briefings")
    .select("career_id, date, seniority, blocks_json")
    .eq("career_id", careerId)
    .order("date", { ascending: false })
    .limit(10);

  if (!data || data.length === 0) return null;

  const sorted = [
    ...data.filter((r) => r.seniority === "Mid Level"),
    ...data.filter((r) => r.seniority !== "Mid Level"),
  ];
  for (const row of sorted) {
    const guide = guideFromRow(
      row as {
        career_id: string;
        date: string | null;
        blocks_json: BriefingBlocks | null;
      }
    );
    if (guide) return guide;
  }
  return null;
}

async function fetchLatestGuides(): Promise<Partial<Record<CareerId, BriefingGuide>>> {
  const sb = getSupabaseAdmin();
  if (!sb) return {};

  try {
    // Query each career independently so active daily verticals do not crowd out
    // archived/retired verticals (such as legal and healthcare) via a global limit.
    const entries = await Promise.all(
      careerIds.map((careerId) => fetchLatestGuideForCareer(sb, careerId))
    );

    const guides: Partial<Record<CareerId, BriefingGuide>> = {};
    for (const guide of entries) {
      if (guide) guides[guide.careerId] = guide;
    }
    return guides;
  } catch {
    return {};
  }
}

export default async function SamplePage({
  searchParams,
}: {
  searchParams: Promise<{ career?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialCareer = normalizeCareer(params.career);
  const guides = await fetchLatestGuides();

  return <SampleGuideClient initialCareer={initialCareer} guides={guides} />;
}
