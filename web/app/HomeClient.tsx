"use client";

import { useEffect, useState } from "react";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Sparkles,
  Mail,
  Check,
  ChevronDown,
  CircleCheck,
  Compass,
  Crown,
  ExternalLink,
  Layout,
  Megaphone,
  TrendingUp,
  Settings,
  Users,
  Palette,
  BarChart3,
  Code,
  Database,
  HeartHandshake,
  PenTool,
  Scale,
  Stethoscope,
  Rocket,
} from "lucide-react";
import TerminalTyping from "./components/TerminalTyping";
import SampleEmail from "./components/SampleEmail";
import { TrackedMastLink } from "./components/AnalyticsTracker";
import {
  careerCategories,
  sampleNewsletters,
  type CareerId,
} from "./lib/careerContent";
import { mastAssessmentUrl } from "./lib/mastFunnel";
import {
  GOOGLE_ADS_PURCHASE_LABEL,
  sendGoogleAdsConversion,
} from "./lib/googleAds";
import { captureCurrentAttribution, trackAnalyticsEvent } from "./lib/clientAnalytics";

/* icon map for career categories */
const iconMap: Record<string, React.ElementType> = {
  Layout,
  Megaphone,
  TrendingUp,
  Settings,
  Users,
  Palette,
  BarChart3,
  Code,
  Database,
  HeartHandshake,
  PenTool,
  Briefcase,
  Scale,
  Stethoscope,
  Rocket,
};

export type SignedInHomeUser = {
  name: string;
  email: string | null;
  careerId: CareerId | null;
  careerName: string | null;
  seniority: string | null;
  plan: string | null;
  confirmed: boolean | null;
  isActive: boolean | null;
  deliveryHour: number | null;
  timezone: string | null;
};

type HomeClientProps = {
  signedInUser: SignedInHomeUser | null;
};

const defaultCareerId: CareerId = "product-management";

/**
 * My Daily Download is now part of My AI Skill Tutor: homepage signup CTAs
 * funnel to MAST's free AI-readiness assessment (utm_campaign=homepage).
 */
const ASSESSMENT_HREF = mastAssessmentUrl("homepage");

const faqData = [
  {
    q: "How do My Daily Download and My AI Skill Tutor work together?",
    a: "My Daily Download is now part of My AI Skill Tutor. You can explore source-cited daily AI briefings across 15 professions here, and take My AI Skill Tutor's free 2-minute assessment to get a 0–100 AI-readiness score, ranked skill gaps, and a 30-day action plan for your role.",
  },
  {
    q: "Do I need an account or credit card for the free AI-readiness assessment?",
    a: "No. You can pick your career role, answer five quick questions, and receive your 0–100 AI-readiness score and skill-gap breakdown without creating an account or entering payment details.",
  },
  {
    q: "What makes this different from other AI newsletters?",
    a: "Most AI newsletters send the same content to everyone. We personalize every briefing to your specific career — a Product Manager gets product-focused AI news, while a Marketer gets marketing-focused updates — and My AI Skill Tutor turns those signals into concrete role skills.",
  },
  {
    q: "Can existing subscribers still manage their briefing or change categories?",
    a: "Yes. Existing My Daily Download subscriptions keep running as normal. Sign in to update your profile, or email support@mydailydownload.com to change your career category, seniority, or delivery preferences.",
  },
  {
    q: "What time are briefings delivered, and how do I cancel?",
    a: "Daily briefings deliver at 7 AM in your local timezone by default (or 12 PM / 6 PM). You can cancel anytime via the one-click unsubscribe link in every email or by emailing support@mydailydownload.com. Pro access continues through the paid period; pro-rated refunds are not offered by default but are reviewed case-by-case.",
  },
];

const howItWorksCards = [
  {
    icon: Briefcase,
    title: "Take the 2-minute assessment",
    description:
      "Select your career role, experience, and goals on My AI Skill Tutor and answer five role-grounded questions — no account required.",
    step: "01",
  },
  {
    icon: Sparkles,
    title: "Get your 0–100 score & skill-gap plan",
    description:
      "See your AI-readiness score benchmarked for your role, your top skill gaps ranked by market impact, and a practical 30-day plan.",
    step: "02",
  },
  {
    icon: Mail,
    title: "Stay sharp with daily role briefings",
    description:
      "Follow source-cited AI news, tools, and workflow playbooks curated across 15 professions — every item linked to its original source.",
    step: "03",
  },
];

/* ───────── Navigation ───────── */
function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "How It Works", href: "#how-it-works" },
    { label: "Careers", href: "#careers" },
    { label: "Guides", href: "/blog" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ];

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    if (href.startsWith("#")) {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav
      data-agent-nav="primary"
      className={`fixed top-0 left-0 right-0 z-50 h-16 flex items-center transition-all duration-300 ${
        scrolled
          ? "bg-[rgba(11,12,16,0.85)] backdrop-blur-xl border-b border-white/[0.08]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1200px] mx-auto w-full px-4 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2 font-semibold text-[#E6E8EE] text-lg tracking-tight"
        >
          <span className="w-2 h-2 rounded-full bg-[#F2A900]" aria-hidden />
          My Daily Download
        </button>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            link.href.startsWith("#") ? (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="text-sm text-[#8A91A0] hover:text-[#E6E8EE] transition-colors"
              >
                {link.label}
              </button>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-[#8A91A0] hover:text-[#E6E8EE] transition-colors"
              >
                {link.label}
              </Link>
            )
          ))}
          <TrackedMastLink
            href={ASSESSMENT_HREF}
            placement="home_nav"
            data-testid="cta-nav-assessment"
            data-agent-action="start-assessment"
            className="text-sm font-semibold bg-[#F2A900] text-[#0B0C10] px-5 py-2.5 rounded-lg hover:bg-[#D49500] hover:shadow-[0_0_20px_rgba(242,169,0,0.3)] hover:-translate-y-0.5 transition-all duration-200"
          >
            Get your free AI score
          </TrackedMastLink>
        </div>

        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          <span
            className={`w-5 h-0.5 bg-[#E6E8EE] transition-transform ${mobileOpen ? "rotate-45 translate-y-2" : ""}`}
          />
          <span
            className={`w-5 h-0.5 bg-[#E6E8EE] transition-opacity ${mobileOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`w-5 h-0.5 bg-[#E6E8EE] transition-transform ${mobileOpen ? "-rotate-45 -translate-y-2" : ""}`}
          />
        </button>
      </div>

      {mobileOpen && (
        <div className="absolute top-16 right-0 w-64 bg-[#1A1D23] border border-white/[0.08] rounded-bl-xl shadow-2xl md:hidden">
          <div className="flex flex-col p-4 gap-4">
            {navLinks.map((link) => (
              link.href.startsWith("#") ? (
                <button
                  key={link.label}
                  onClick={() => scrollTo(link.href)}
                  className="text-left text-sm text-[#8A91A0] hover:text-[#E6E8EE] transition-colors py-2"
                >
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-left text-sm text-[#8A91A0] hover:text-[#E6E8EE] transition-colors py-2"
                >
                  {link.label}
                </Link>
              )
            ))}
            <TrackedMastLink
              href={ASSESSMENT_HREF}
              placement="home_nav_mobile"
              onClick={() => setMobileOpen(false)}
              data-testid="cta-nav-assessment-mobile"
              data-agent-action="start-assessment"
              className="text-sm font-semibold bg-[#F2A900] text-[#0B0C10] px-5 py-2.5 rounded-lg hover:bg-[#D49500] transition-colors text-center"
            >
              Get your free AI score
            </TrackedMastLink>
          </div>
        </div>
      )}
    </nav>
  );
}

function formatPlan(plan: string | null): string {
  if (!plan) return "Free";
  return plan.toLowerCase() === "pro" ? "Pro" : "Free";
}

function formatDeliveryTime(hour: number | null, timezone: string | null): string {
  if (hour === null) return "7 AM local";
  const suffix = hour >= 12 ? "PM" : "AM";
  const value = hour % 12 || 12;
  return timezone ? `${value} ${suffix} ${timezone}` : `${value} ${suffix} local`;
}

function SignedInNavigation() {
  return (
    <nav data-agent-nav="signed-in" className="sticky top-0 z-50 h-16 flex items-center bg-[#0B0C10]/90 backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-[1200px] mx-auto w-full px-4 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold text-[#E6E8EE] text-lg tracking-tight"
        >
          <span className="w-2 h-2 rounded-full bg-[#F2A900]" aria-hidden />
          My Daily Download
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/sample"
            className="hidden sm:inline-flex items-center gap-2 text-sm text-[#8A91A0] hover:text-[#F2A900] transition-colors"
          >
            Guides
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <Link
            href="/onboarding"
            className="hidden sm:inline-flex text-sm font-semibold bg-[#F2A900] text-[#0B0C10] px-4 py-2 rounded-lg hover:bg-[#D49500] transition-colors"
          >
            Profile
          </Link>
          <UserButton />
        </div>
      </div>
    </nav>
  );
}

function StatusBadge({
  confirmed,
  isActive,
}: {
  confirmed: boolean | null;
  isActive: boolean | null;
}) {
  if (isActive === false) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-200">
        Paused
      </span>
    );
  }
  if (confirmed === false) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-[#F2A900]/30 bg-[#F2A900]/10 px-3 py-1 text-xs font-semibold text-[#F2A900]">
        Confirm email
      </span>
    );
  }
  if (confirmed === true) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
        <CircleCheck className="h-3.5 w-3.5" aria-hidden />
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-semibold text-[#E6E8EE]">
      Account ready
    </span>
  );
}

function SignedInHome({ user }: { user: SignedInHomeUser }) {
  const careerId = user.careerId ?? defaultCareerId;
  const careerName = user.careerName ?? "Career profile";
  const firstName = user.name.split(" ")[0] || "there";
  const hasProfile = Boolean(user.careerId);
  const plan = formatPlan(user.plan);
  const deliveryTime = formatDeliveryTime(user.deliveryHour, user.timezone);

  const stats = [
    {
      label: "Briefing",
      value: hasProfile ? careerName : "Not set",
      detail: user.seniority ?? "Choose a role and seniority",
      icon: Compass,
    },
    {
      label: "Plan",
      value: plan,
      detail: plan === "Pro" ? "Friday Roundup included" : "Daily briefing active",
      icon: Crown,
    },
    {
      label: "Delivery",
      value: deliveryTime,
      detail: user.confirmed === false ? "Email confirmation pending" : "Inbox schedule",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#0B0C10] text-[#E6E8EE]">
      <SignedInNavigation />
      <main className="px-4 pb-20">
        <div className="max-w-[1200px] mx-auto mt-6 rounded-xl border border-[#F2A900]/30 bg-[#F2A900]/[0.06] px-5 py-4 text-sm text-[#8A91A0] leading-relaxed">
          <span className="font-semibold text-[#E6E8EE]">
            My Daily Download is now part of My AI Skill Tutor.
          </span>{" "}
          Your subscription keeps working — and you can now{" "}
          <TrackedMastLink
            href={ASSESSMENT_HREF}
            placement="signed_in_home_banner"
            className="font-semibold text-[#F2A900] hover:underline"
          >
            get a free 0-100 AI-readiness score for your role
          </TrackedMastLink>{" "}
          plus a skill-gap report (about 2 minutes, no account required).
        </div>
        <section className="max-w-[1200px] mx-auto pt-16 md:pt-20">
          <div className="grid lg:grid-cols-[1fr_420px] gap-10 items-start">
            <div className="max-w-[680px]">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <p className="section-label">Signed in</p>
                <StatusBadge confirmed={user.confirmed} isActive={user.isActive} />
              </div>
              <h1 className="text-[clamp(34px,5vw,56px)] font-bold leading-[1.05] tracking-[-0.03em]">
                Welcome back, {firstName}.
              </h1>
              <p className="mt-6 text-lg text-[#8A91A0] leading-relaxed max-w-[560px]">
                {hasProfile
                  ? `Your ${careerName} briefing is ready to review.`
                  : "Set your briefing profile so tomorrow's edition knows what to prioritize."}
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  href={`/sample?career=${careerId}`}
                  data-testid="cta-open-guide"
                  data-agent-action="view-sample"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#F2A900] text-[#0B0C10] font-semibold rounded-lg hover:bg-[#D49500] hover:shadow-[0_0_20px_rgba(242,169,0,0.3)] hover:-translate-y-0.5 transition-all duration-200"
                >
                  Open latest guide
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href={hasProfile ? "/onboarding" : "/onboarding?source=signed-in-home"}
                  data-testid="cta-update-profile"
                  data-agent-action="update-profile"
                  className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/[0.08] text-[#E6E8EE] font-medium rounded-lg hover:border-[#F2A900] hover:text-[#F2A900] transition-all duration-200"
                >
                  {hasProfile ? "Update profile" : "Finish profile"}
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#1A1D23] p-6 shadow-[0_16px_50px_rgba(0,0,0,0.28)]">
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#8A91A0]">
                    Account
                  </p>
                  <p className="mt-2 text-sm text-[#E6E8EE] break-all">
                    {user.email ?? "Signed in"}
                  </p>
                </div>
                <UserButton />
              </div>
              <div className="mt-5 grid gap-4">
                {stats.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-[36px_1fr] gap-3 rounded-xl border border-white/[0.08] bg-[#0B0C10] p-4"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2A900]/10 text-[#F2A900]">
                      <item.icon className="h-4 w-4" aria-hidden />
                    </div>
                    <div>
                      <p className="text-xs text-[#8A91A0]">{item.label}</p>
                      <p className="mt-1 text-sm font-semibold text-[#E6E8EE]">
                        {item.value}
                      </p>
                      <p className="mt-1 text-xs text-[#8A91A0]">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-[1200px] mx-auto mt-16 md:mt-20 grid lg:grid-cols-[0.82fr_1.18fr] gap-10 items-start">
          <div className="pt-2">
            <p className="section-label mb-4">Today</p>
            <h2 className="text-[clamp(26px,4vw,38px)] font-semibold tracking-[-0.02em]">
              Your briefing lane
            </h2>
            <p className="mt-4 text-base text-[#8A91A0] leading-relaxed">
              {hasProfile
                ? `The current guide is tuned for ${careerName}${user.seniority ? ` at ${user.seniority} level` : ""}.`
                : "The current guide preview uses Product Manager until your profile is complete."}
            </p>
            <div className="mt-7 grid gap-3 text-sm text-[#E6E8EE]">
              <div className="flex items-center gap-3">
                <Check className="h-4 w-4 text-[#F2A900]" aria-hidden />
                Source-cited AI updates
              </div>
              <div className="flex items-center gap-3">
                <Check className="h-4 w-4 text-[#F2A900]" aria-hidden />
                Role-specific action items
              </div>
              <div className="flex items-center gap-3">
                <Check className="h-4 w-4 text-[#F2A900]" aria-hidden />
                Tool and workflow picks
              </div>
            </div>
          </div>

          <SampleEmail careerId={careerId} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

/* ───────── Hero ───────── */
function HeroSection() {
  return (
    <section className="relative min-h-[100dvh] flex items-center bg-[#0B0C10] overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 70% 40%, rgba(242, 169, 0, 0.06) 0%, transparent 60%)",
        }}
      />

      <div className="max-w-[1200px] mx-auto w-full px-4 pt-24 pb-16 grid lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="max-w-[600px]">
          <p className="section-label mb-6">My Daily Download × My AI Skill Tutor</p>
          <h1 className="text-[clamp(36px,5vw,64px)] font-bold text-[#E6E8EE] leading-[1.1] tracking-[-0.03em]">
            AI intelligence &amp; skill readiness for your career
          </h1>
          <p className="mt-6 text-lg md:text-xl text-[#8A91A0] max-w-[520px] leading-relaxed">
            My Daily Download is now part of My AI Skill Tutor. Benchmark your
            role in 2 minutes with a free 0–100 AI-readiness score and ranked
            skill gaps — paired with source-cited daily AI briefings.
          </p>
          <div className="flex flex-wrap gap-4 mt-10">
            <TrackedMastLink
              href={ASSESSMENT_HREF}
              placement="home_hero"
              data-testid="cta-hero-assessment"
              data-agent-action="start-assessment"
              className="px-8 py-3.5 bg-[#F2A900] text-[#0B0C10] font-semibold rounded-lg hover:bg-[#D49500] hover:shadow-[0_0_20px_rgba(242,169,0,0.3)] hover:-translate-y-0.5 transition-all duration-200"
            >
              Get your free AI-readiness score
            </TrackedMastLink>
            <Link
              href="/sample"
              data-testid="cta-hero-sample"
              data-agent-action="view-sample"
              className="px-8 py-3.5 border border-white/[0.08] text-[#E6E8EE] font-medium rounded-lg hover:border-[#F2A900] hover:text-[#F2A900] transition-all duration-200"
            >
              Browse role briefings
            </Link>
          </div>
          <p className="mt-6 text-sm text-[#A0A8B8]">
            Free 0–100 role score · Ranked skill-gap report · 30-day plan · ~2 min, no account required
          </p>
        </div>

        <div>
          <TerminalTyping />
        </div>
      </div>
    </section>
  );
}

/* ───────── Trust Bar ───────── */
function TrustBar() {
  const trustPoints = [
    "2-min free score",
    "No account required",
    "Real cited sources",
    "No profile data in ads",
  ];
  return (
    <div className="w-full bg-[#1A1D23] border-y border-white/[0.08] py-8 px-4">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
        <span className="text-sm text-[#8A91A0] whitespace-nowrap">
          Built for clarity &amp; trust
        </span>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
          {trustPoints.map((name) => (
            <span
              key={name}
              className="text-[#A0A8B8] font-semibold text-sm tracking-wide hover:text-[#F2A900] transition-all duration-300"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────── How It Works ───────── */
function HowItWorksSection() {
  return (
    <section id="how-it-works" className="w-full bg-[#0B0C10] py-24 md:py-32 px-4">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-16">
          <p className="section-label mb-4">How It Works</p>
          <h2 className="text-[clamp(28px,4vw,40px)] font-semibold text-[#E6E8EE] tracking-[-0.02em]">
            From AI-Readiness Benchmark to Daily Edge
          </h2>
          <p className="mt-4 text-lg text-[#8A91A0] max-w-[540px] mx-auto">
            Benchmark where your role stands in 2 minutes, then stay current
            without generic tech hype.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {howItWorksCards.map((card) => (
            <div
              key={card.step}
              className="relative bg-[#1A1D23] border border-white/[0.08] rounded-2xl p-8 md:p-10 group hover:border-[rgba(242,169,0,0.3)] hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)] transition-all duration-300"
            >
              <span className="absolute top-4 right-6 text-[48px] font-bold text-[rgba(242,169,0,0.15)] leading-none select-none">
                {card.step}
              </span>
              <card.icon className="w-8 h-8 text-[#F2A900] mb-6" />
              <h3 className="text-xl font-semibold text-[#E6E8EE] mb-3">
                {card.title}
              </h3>
              <p className="text-[#8A91A0] leading-relaxed">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Career Categories ───────── */
function CareerCategoriesSection() {
  return (
    <section id="careers" className="w-full bg-[#1A1D23] py-24 md:py-32 px-4">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-16">
          <p className="section-label mb-4">For Every Career</p>
          <h2 className="text-[clamp(28px,4vw,40px)] font-semibold text-[#E6E8EE] tracking-[-0.02em]">
            Personalized for every profession
          </h2>
          <p className="mt-4 text-lg text-[#8A91A0]">
            15 career verticals. Yours is in here.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {careerCategories.map((career) => {
            const IconComponent = iconMap[career.icon] || Briefcase;
            return (
              <Link
                key={career.id}
                href={`/ai-for/${career.id}`}
                className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-6 group hover:border-[rgba(242,169,0,0.3)] hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)] transition-all duration-300 cursor-pointer block"
              >
                <IconComponent className="w-7 h-7 text-[#F2A900] mb-4" />
                <h3 className="text-[15px] font-semibold text-[#E6E8EE] mb-1.5">
                  {career.name}
                </h3>
                <p className="text-[13px] text-[#8A91A0] leading-relaxed">
                  {career.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────── Sample Newsletter Preview ───────── */
function SamplePreviewSection() {
  const [selectedCareer, setSelectedCareer] = useState("product-management");

  const careerOptions = Object.values(sampleNewsletters).map((s) => ({
    id: s.careerId,
    name: s.careerName,
  }));
  const selectedCareerName =
    careerOptions.find((opt) => opt.id === selectedCareer)?.name ?? "your role";

  return (
    <section id="preview" className="w-full bg-[#0B0C10] py-24 md:py-32 px-4">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="section-label mb-4">Daily Briefing Preview</p>
            <h2 className="text-[clamp(28px,4vw,40px)] font-semibold text-[#E6E8EE] tracking-[-0.02em] mb-4">
              See the briefing — then benchmark your role
            </h2>
            <p className="text-base text-[#8A91A0] max-w-[460px] leading-relaxed mb-6">
              Preview how My Daily Download curates real, source-cited AI moves
              for 15 careers — then run the 2-minute My AI Skill Tutor
              assessment to see where your {selectedCareerName} AI skills stand.
            </p>

            <div className="mb-6">
              <label
                htmlFor="home-sample-career-select"
                className="text-xs text-[#8A91A0] mb-2 block"
              >
                Preview for:
              </label>
              <select
                id="home-sample-career-select"
                value={selectedCareer}
                onChange={(e) => setSelectedCareer(e.target.value)}
                className="bg-[#1A1D23] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-[#E6E8EE] focus:outline-none focus:border-[#F2A900] cursor-pointer"
              >
                {careerOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TrackedMastLink
                href={mastAssessmentUrl("homepage", selectedCareer)}
                placement="home_sample_cta"
                careerId={selectedCareer}
                data-testid="cta-sample-section-assessment"
                data-agent-action="start-assessment"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#F2A900] text-[#0B0C10] font-semibold rounded-lg hover:bg-[#D49500] hover:shadow-[0_0_20px_rgba(242,169,0,0.3)] hover:-translate-y-0.5 transition-all duration-200"
              >
                Score my {selectedCareerName} AI skills →
              </TrackedMastLink>
              <Link
                href={`/sample?career=${selectedCareer}`}
                className="inline-flex items-center gap-2 px-6 py-3 border border-white/[0.08] text-[#E6E8EE] font-medium rounded-lg hover:border-[#F2A900] hover:text-[#F2A900] transition-all duration-200"
              >
                View Full Guide →
              </Link>
            </div>
            <p className="mt-3 text-xs text-[#8A91A0]">
              Free 0–100 score + skill-gap report for {selectedCareerName} · ~2 min, no account required.
            </p>
          </div>

          <div>
            <SampleEmail
              careerId={selectedCareer}
              ctaPlacement="home_sample_card"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Pricing ───────── */
function PricingSection() {
  const freeFeatures = [
    "0–100 AI-readiness score (~2 min, no account)",
    "Skill-gap report ranked by market impact",
    "Personalized 30-day action plan",
    "Public role guides & Rolling trailing 2-week archive previews",
  ];
  const tutorFeatures = [
    "Everything in Free assessment & report",
    "Daily career-specific AI news briefings in your dashboard",
    "Dedicated AI skills modules + 24/7 AI tutor",
    "Legacy subscriber perks (Friday Roundup deep-dive & full archive) stay active",
  ];

  return (
    <section id="pricing" className="w-full bg-[#1A1D23] py-24 md:py-32 px-4">
      <div className="max-w-[840px] mx-auto">
        <div className="text-center mb-16">
          <p className="section-label mb-4">Free Assessment &amp; Tutor Access</p>
          <h2 className="text-[clamp(28px,4vw,40px)] font-semibold text-[#E6E8EE] tracking-[-0.02em]">
            Start Free with Your AI Score. Go Deeper When You&apos;re Ready.
          </h2>
          <p className="mt-4 text-base text-[#8A91A0] max-w-[580px] mx-auto">
            My Daily Download is now part of My AI Skill Tutor — no credit card
            or account required to get your score and skill-gap report.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-[#0B0C10] border border-white/[0.08] rounded-2xl p-8 md:p-10 flex flex-col">
            <h3 className="text-2xl font-semibold text-[#E6E8EE] mb-2">
              Free Assessment &amp; Guides
            </h3>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-5xl font-bold text-[#E6E8EE]">$0</span>
              <span className="text-base text-[#8A91A0]">/ 2 min</span>
            </div>
            <p className="text-sm text-[#8A91A0] mb-8">
              Benchmark your role and browse daily briefings.
            </p>
            <ul className="space-y-4 mb-8 flex-1">
              {freeFeatures.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                  <span className="text-sm text-[#E6E8EE]">{f}</span>
                </li>
              ))}
            </ul>
            <TrackedMastLink
              href={ASSESSMENT_HREF}
              placement="home_pricing_free"
              data-testid="cta-pricing-free"
              data-agent-action="start-assessment"
              className="block text-center w-full py-3.5 border border-white/[0.08] text-[#E6E8EE] font-semibold rounded-lg hover:border-[#F2A900] hover:text-[#F2A900] transition-all duration-200"
            >
              Get your free AI score
            </TrackedMastLink>
          </div>

          <div className="relative bg-[#0B0C10] border-2 border-[#F2A900] rounded-2xl p-8 md:p-10 flex flex-col">
            <div className="absolute top-0 right-0 bg-[#F2A900] text-[#0B0C10] text-[11px] font-semibold uppercase px-3 py-1.5 rounded-bl-xl rounded-tr-[14px]">
              Full Ecosystem
            </div>
            <h3 className="text-2xl font-semibold text-[#E6E8EE] mb-2">
              My AI Skill Tutor
            </h3>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-5xl font-bold text-[#F2A900]">$49.99</span>
              <span className="text-base text-[#8A91A0]">/month</span>
            </div>
            <p className="text-sm text-[#8A91A0] mb-8">
              Unlocked via 7-day trial after your free assessment. Cancel anytime.
            </p>
            <ul className="space-y-4 mb-8 flex-1">
              {tutorFeatures.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#F2A900] mt-0.5 shrink-0" />
                  <span className="text-sm text-[#E6E8EE]">{f}</span>
                </li>
              ))}
            </ul>
            <TrackedMastLink
              href={ASSESSMENT_HREF}
              placement="home_pricing_pro"
              data-testid="cta-pricing-pro"
              data-agent-action="start-assessment"
              className="block text-center w-full py-3.5 bg-[#F2A900] text-[#0B0C10] font-semibold rounded-lg hover:bg-[#D49500] hover:shadow-[0_0_20px_rgba(242,169,0,0.3)] hover:-translate-y-0.5 transition-all duration-200"
            >
              Start with the free assessment →
            </TrackedMastLink>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#8A91A0]">
          Existing My Daily Download subscriber?{" "}
          <Link href="/onboarding" className="text-[#F2A900] hover:underline">
            Manage your legacy briefing profile
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

/* ───────── FAQ ───────── */
function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqData.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
  return (
    <section id="faq" className="w-full bg-[#0B0C10] py-24 md:py-32 px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="max-w-[800px] mx-auto">
        <div className="text-center mb-16">
          <p className="section-label mb-4">FAQ</p>
          <h2 className="text-[clamp(28px,4vw,40px)] font-semibold text-[#E6E8EE] tracking-[-0.02em]">
            Questions? Answered.
          </h2>
        </div>

        <div className="divide-y divide-white/[0.08]">
          {faqData.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i}>
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between py-6 text-left group"
                >
                  <span className="text-lg font-medium text-[#E6E8EE] pr-4 group-hover:text-[#F2A900] transition-colors">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#8A91A0] shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-400 ease-out ${isOpen ? "max-h-96 pb-6" : "max-h-0"}`}
                >
                  <p className="text-base text-[#8A91A0] leading-relaxed">{faq.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────── Final CTA ───────── */
function FinalCTASection() {
  return (
    <section className="w-full bg-[#1A1D23] py-24 md:py-32 px-4">
      <div className="max-w-[640px] mx-auto">
        <div className="relative bg-[#0B0C10] border border-white/[0.08] rounded-3xl p-10 md:p-16 text-center overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(242, 169, 0, 0.08) 0%, transparent 60%)",
            }}
          />
          <div className="relative z-10">
            <h2 className="text-[clamp(28px,5vw,48px)] font-bold text-[#E6E8EE] tracking-[-0.02em]">
              Benchmark your AI readiness. Keep your daily edge.
            </h2>
            <p className="mt-6 text-lg text-[#8A91A0] max-w-[490px] mx-auto">
              My Daily Download is now part of My AI Skill Tutor. Start with a
              free 0–100 AI-readiness score for your role, ranked skill gaps,
              and a 30-day plan — about 2 minutes, no account required.
            </p>
            <div className="mt-10">
              <TrackedMastLink
                href={ASSESSMENT_HREF}
                placement="home_final_cta"
                data-testid="cta-final-assessment"
                data-agent-action="start-assessment"
                className="inline-block px-12 py-4 bg-[#F2A900] text-[#0B0C10] font-semibold text-lg rounded-lg hover:bg-[#D49500] hover:shadow-[0_0_20px_rgba(242,169,0,0.3)] hover:-translate-y-0.5 transition-all duration-200"
              >
                Get your free AI-readiness score
              </TrackedMastLink>
            </div>
            <div className="mt-4">
              <Link
                href="/sample"
                className="text-sm text-[#8A91A0] hover:text-[#F2A900] transition-colors"
              >
                Or browse daily role briefings →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Footer ───────── */
function SiteFooter() {
  return (
    <footer className="w-full bg-[#0B0C10] border-t border-white/[0.08] py-12 px-4">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 text-[#E6E8EE] font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#F2A900]" aria-hidden />
          My Daily Download
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#8A91A0]">
          <Link href="/sample" className="hover:text-[#F2A900] transition-colors">
            Guide
          </Link>
          <Link href="/blog" className="hover:text-[#F2A900] transition-colors">
            Guides
          </Link>
          <Link href="/privacy" className="hover:text-[#F2A900] transition-colors">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#F2A900] transition-colors">
            Terms
          </Link>
          <Link href="/contact" className="hover:text-[#F2A900] transition-colors">
            Contact
          </Link>
          <Link href="/refunds" className="hover:text-[#F2A900] transition-colors">
            Refunds
          </Link>
          <a href="/llms.txt" className="hover:text-[#F2A900] transition-colors">
            llms.txt
          </a>
          <a href="/agents.md" className="hover:text-[#F2A900] transition-colors">
            agents.md
          </a>
        </div>
        <p className="text-xs text-[#8A91A0]">
          © {new Date().getUTCFullYear()} My Daily Download. Every item cites a real
          source.
        </p>
      </div>
    </footer>
  );
}

export default function HomeClient({ signedInUser }: HomeClientProps) {
  useEffect(() => {
    captureCurrentAttribution();
    trackAnalyticsEvent("landing_viewed", {
      page: "home",
      signed_in: Boolean(signedInUser),
    });

    if (!GOOGLE_ADS_PURCHASE_LABEL) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("pro") !== "success") return;

    const dedupeKey = "my-daily-download:google-ads:purchase";
    if (window.sessionStorage.getItem(dedupeKey)) return;
    trackAnalyticsEvent("pro_purchase_completed", {
      plan: "pro",
      source: "stripe_checkout_return",
    });

    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      const sent = sendGoogleAdsConversion(GOOGLE_ADS_PURCHASE_LABEL, {
        dedupeKey,
        value: 1.0,
        currency: "USD",
      });
      if (sent) window.sessionStorage.setItem(dedupeKey, "1");
      if (sent || attempts >= 8) window.clearInterval(interval);
    }, 400);

    return () => window.clearInterval(interval);
  }, [signedInUser]);

  if (signedInUser) {
    return <SignedInHome user={signedInUser} />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#0B0C10]">
      <Navigation />
      <main>
        <HeroSection />
        <TrustBar />
        <HowItWorksSection />
        <CareerCategoriesSection />
        <SamplePreviewSection />
        <PricingSection />
        <FAQSection />
        <FinalCTASection />
      </main>
      <SiteFooter />
    </div>
  );
}
