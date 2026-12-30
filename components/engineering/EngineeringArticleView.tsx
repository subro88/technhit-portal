"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Post } from "@/lib/posts";
import AcCircuitsLabEmbed from "@/components/visual-lab/AcCircuitsLabEmbed";
import AcCircuitsExamPractice from "@/components/engineering/AcCircuitsExamPractice";
import {
  ArrowLeft,
  BookOpen,
  Box,
  Calendar,
  Calculator,
  Clock,
  Zap,
} from "lucide-react";

type EngineeringTab = "guide" | "lab" | "practice";

interface EngineeringArticleViewProps {
  post: Post;
  initialTab?: EngineeringTab;
  children: React.ReactNode;
}

function EngineeringArticleViewInner({
  post,
  initialTab = "guide",
  children,
}: EngineeringArticleViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("mode");
  const resolvedInitial: EngineeringTab =
    tabParam === "lab"
      ? "lab"
      : tabParam === "practice"
      ? "practice"
      : initialTab;

  const [tab, setTab] = useState<EngineeringTab>(resolvedInitial);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHeading, setActiveHeading] = useState<string>("");

  useEffect(() => {
    const p = searchParams.get("mode");
    if (p === "lab") setTab("lab");
    else if (p === "practice") setTab("practice");
    else setTab("guide");
  }, [searchParams]);

  // Extract ## / ### headings for the Study Guide TOC rail
  const tocItems = useMemo(() => {
    const matches = post.content?.match(/^#{2,3}\s+(.+)$/gm) || [];
    const items: { id: string; title: string }[] = [];
    for (const m of matches) {
      const raw = m.replace(/^#{2,3}\s+/, "").trim();
      const id = raw
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (id && !items.some((i) => i.id === id)) {
        items.push({ id, title: raw });
      }
    }
    return items;
  }, [post.content]);

  useEffect(() => {
    if (tab !== "guide") return;
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) {
        setScrollProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [tab]);

  useEffect(() => {
    if (tab !== "guide" || tocItems.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeading(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "0px 0px -65% 0px", threshold: 0.1 }
    );
    tocItems.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [tab, tocItems]);

  const switchTab = (next: EngineeringTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "guide") url.searchParams.delete("mode");
    else url.searchParams.set("mode", next);
    router.replace(url.pathname + url.search, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen pb-16">
      {/* Compact Sticky Engineering Tab & Reading Progress Strip */}
      <div className="no-print sticky top-20 z-30 border-b border-[var(--ink-faint,#374151)] bg-[var(--paper-light,#0d1117)]/95 backdrop-blur-md transition-colors">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-2 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/engineering/electrical"
            className="no-fg-link inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-2,#a1a1aa)] hover:text-[var(--orange,#FF7A33)] transition-colors min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Electrical Engineering</span>
            <span className="sm:hidden">Back</span>
          </Link>

          <nav
            role="tablist"
            aria-label="Engineering lesson views"
            className="inline-flex rounded-lg border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#07090e)] p-0.5 gap-0.5"
          >
            {(
              [
                { id: "guide", label: "Study Guide", short: "Guide", Icon: BookOpen },
                { id: "lab", label: "3D Lab", short: "3D Lab", Icon: Box },
                { id: "practice", label: "Exam Practice", short: "Exam", Icon: Calculator },
              ] as const
            ).map(({ id, label, short, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => switchTab(id)}
                  className={`min-h-[40px] sm:min-h-[36px] px-3 sm:px-4 rounded-md font-grotesk text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[var(--ink,#f4f4f5)] text-[var(--paper-white,#07090e)]"
                      : "text-[var(--ink-2,#a1a1aa)] hover:bg-[var(--paper-warm,#161b22)] hover:text-[var(--ink,#f4f4f5)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden">{short}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3 font-mono text-[11px] text-[var(--ink-soft,#a1a1aa)] min-w-[115px] justify-end">
            {tab === "guide" ? (
              <span>
                READ <strong className="text-[var(--orange-deep,#FF945A)]">{scrollProgress}%</strong>
              </span>
            ) : tab === "lab" ? (
              <span className="inline-flex items-center gap-1.5 text-[var(--green,#10B981)] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[var(--green,#10B981)]" />
                LIVE 3D
              </span>
            ) : (
              <span>15 MARKS PREP</span>
            )}
          </div>
        </div>

        {/* Hairline reading progress bar */}
        <div className="h-[2px] w-full bg-transparent">
          <div
            className="h-full bg-[var(--orange,#FF7A33)] transition-[width] duration-150"
            style={{ width: tab === "guide" ? `${scrollProgress}%` : "100%", opacity: tab === "guide" ? 1 : 0.35 }}
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 space-y-8">
        {/* Clean Swiss-Drafting Header Card (compact in Lab mode) */}
        {tab !== "lab" && (
          <header className="no-print rounded-2xl border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] p-6 sm:p-8 transition-colors">
            <div className="flex flex-wrap items-center gap-2.5 mb-3 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--orange,#FF7A33)]/50 bg-[var(--orange-soft,rgba(255,122,51,0.1))] text-[var(--orange-deep,#FF945A)] font-bold uppercase tracking-wider">
                <Zap className="w-3 h-3" />
                <span>Engineering · Electrical</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--ink-soft,#a1a1aa)]">
                <Calendar className="w-3.5 h-3.5" />
                <span>{post.date}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--ink-soft,#a1a1aa)]">
                <Clock className="w-3.5 h-3.5" />
                <span>{post.readTime} min study</span>
              </span>
            </div>

            <h1 className="font-grotesk font-bold text-2xl sm:text-4xl lg:text-[2.6rem] leading-[1.12] tracking-tight text-[var(--ink,#f4f4f5)] max-w-4xl">
              {post.title}
            </h1>
            <p className="mt-3 font-newsreader text-base sm:text-lg leading-relaxed text-[var(--ink-2,#d4d4d8)] max-w-3xl">
              {post.summary}
            </p>

            {tab === "guide" && (
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => switchTab("lab")}
                  className="min-h-[44px] px-5 rounded-lg bg-[var(--ink,#f4f4f5)] text-[var(--paper-white,#07090e)] hover:bg-[var(--orange,#FF7A33)] hover:text-[#FCF9EF] font-grotesk text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Box className="w-4 h-4" />
                  <span>Open Full 3D Lab →</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab("practice")}
                  className="min-h-[44px] px-5 rounded-lg border border-[var(--ink-faint,#374151)] bg-[var(--paper,#07090e)] text-[var(--ink,#f4f4f5)] hover:border-[var(--orange,#FF7A33)] hover:text-[var(--orange-deep,#FF945A)] font-grotesk text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Calculator className="w-4 h-4" />
                  <span>15-Mark Exam Practice</span>
                </button>
              </div>
            )}
          </header>
        )}

        {/* TAB 1: STUDY GUIDE */}
        {tab === "guide" && (
          <div className="grid lg:grid-cols-[240px_minmax(0,1fr)] gap-10 items-start">
            {tocItems.length > 0 && (
              <aside className="hidden lg:block sticky top-36">
                <div className="border-t-2 border-[var(--ink,#f4f4f5)] pt-3">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--ink-soft,#a1a1aa)] mb-3">
                    Contents
                  </div>
                  <nav className="space-y-1">
                    {tocItems.map((item) => {
                      const isActive = activeHeading === item.id;
                      return (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                            setActiveHeading(item.id);
                          }}
                          className={`no-fg-link block py-1.5 px-2 rounded text-[13px] font-grotesk transition-colors leading-snug ${
                            isActive
                              ? "bg-[var(--orange-soft,rgba(255,122,51,0.12))] text-[var(--orange-deep,#FF945A)] font-semibold"
                              : "text-[var(--ink-2,#a1a1aa)] hover:text-[var(--ink,#f4f4f5)]"
                          }`}
                        >
                          {item.title}
                        </a>
                      );
                    })}
                  </nav>
                </div>
              </aside>
            )}

            <article className="min-w-0 max-w-[78ch] font-newsreader text-[17px] leading-[1.7] text-[var(--ink,#f4f4f5)]">
              {children}
              <div className="mt-10 rounded-xl border border-[var(--ink-faint,#374151)] bg-[var(--paper-warm,#161b22)] p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--orange-deep,#FF945A)] font-bold">
                    Ready to test yourself?
                  </div>
                  <p className="font-grotesk text-base sm:text-lg font-bold text-[var(--ink,#f4f4f5)] mt-0.5">
                    Solve 4 Indian 50 Hz numericals &amp; 8 Unit 02 exam MCQs
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab("practice")}
                  className="min-h-[44px] px-5 rounded-lg bg-[var(--ink,#f4f4f5)] text-[var(--paper-white,#07090e)] hover:bg-[var(--orange,#FF7A33)] hover:text-[#FCF9EF] font-grotesk text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Calculator className="w-4 h-4" />
                  <span>Open Exam Practice →</span>
                </button>
              </div>
            </article>
          </div>
        )}

        {/* TAB 2: FULL-WIDTH 3D INKWORKS LAB */}
        {tab === "lab" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-grotesk font-bold text-xl sm:text-2xl text-[var(--ink,#f4f4f5)]">
                Interactive 3D Workbench — {post.title}
              </h1>
              <span className="font-mono text-xs text-[var(--ink-soft,#a1a1aa)]">
                Drag to orbit · Space to play/pause · Toggle Field Guide ↔ Terminal in header
              </span>
            </div>
            <AcCircuitsLabEmbed
              initialLayout="sheet"
              heightClass="h-[calc(100vh-200px)] min-h-[640px]"
              showArticleLink={false}
            />
          </div>
        )}

        {/* TAB 3: EXAM PRACTICE WORKBENCH */}
        {tab === "practice" && <AcCircuitsExamPractice />}
      </div>
    </div>
  );
}

export default function EngineeringArticleView(props: EngineeringArticleViewProps) {
  return (
    <React.Suspense
      fallback={<div className="min-h-screen bg-[var(--paper,#07090e)]" />}
    >
      <EngineeringArticleViewInner {...props} />
    </React.Suspense>
  );
}
