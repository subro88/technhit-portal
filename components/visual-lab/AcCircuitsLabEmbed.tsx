"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Maximize2, ExternalLink, BookOpen, LayoutGrid, SlidersHorizontal } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeContext";

interface AcCircuitsLabEmbedProps {
  initialLayout?: "sheet" | "figure";
  heightClass?: string;
  showArticleLink?: boolean;
  onExpandFull?: () => void;
}

export default function AcCircuitsLabEmbed({
  initialLayout = "sheet",
  heightClass = "h-[720px]",
  showArticleLink = true,
  onExpandFull,
}: AcCircuitsLabEmbedProps) {
  const { theme } = useTheme();
  const [layout, setLayout] = useState<"sheet" | "figure">(initialLayout);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const initialThemeRef = useRef(theme);

  const src = `/labs/ac-circuits-resonance/index.html?layout=${layout}&theme=${initialThemeRef.current}`;

  // Sync theme changes seamlessly via postMessage without reloading the 3D scene
  useEffect(() => {
    initialThemeRef.current = theme;
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: "technhit-theme", theme }, window.location.origin);
    }
  }, [theme]);

  const handleLoad = () => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: "technhit-theme", theme }, window.location.origin);
    }
  };

  return (
    <div className="my-6 rounded-xl border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] overflow-hidden shadow-sm transition-colors">
      {/* Unified Field-Guide / Terminal Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-[var(--ink-faint,#374151)] bg-[var(--paper-warm,#161b22)]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-2 w-2 rounded-full bg-[var(--green,#10B981)] shrink-0" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink,#f4f4f5)] truncate">
            Inkworks 3D · Unit 02 AC Circuits
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-md border border-[var(--ink-faint,#374151)] overflow-hidden text-xs font-mono"
            role="group"
            aria-label="Lab layout"
          >
            <button
              type="button"
              onClick={() => setLayout("sheet")}
              className={`min-h-[36px] sm:min-h-[30px] px-2.5 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                layout === "sheet"
                  ? "bg-[var(--ink,#f4f4f5)] text-[var(--paper-white,#07090e)] font-bold"
                  : "bg-[var(--paper-white,#0d1117)] text-[var(--ink-2,#d4d4d8)] hover:bg-[var(--paper-light,#1f2937)]"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Sheet</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout("figure")}
              className={`min-h-[36px] sm:min-h-[30px] px-2.5 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                layout === "figure"
                  ? "bg-[var(--ink,#f4f4f5)] text-[var(--paper-white,#07090e)] font-bold"
                  : "bg-[var(--paper-white,#0d1117)] text-[var(--ink-2,#d4d4d8)] hover:bg-[var(--paper-light,#1f2937)]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Figure</span>
            </button>
          </div>

          {showArticleLink && (
            <Link
              href="/engineering/electrical/single-phase-ac-circuits-and-resonance"
              className="no-fg-link min-h-[36px] sm:min-h-[30px] px-2.5 rounded-md border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] text-xs font-mono text-[var(--ink,#f4f4f5)] hover:border-[var(--orange,#FF7A33)] hover:text-[var(--orange,#FF7A33)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Study Guide</span>
            </Link>
          )}

          {onExpandFull ? (
            <button
              type="button"
              onClick={onExpandFull}
              className="min-h-[36px] sm:min-h-[30px] px-2.5 rounded-md border border-[var(--orange,#FF7A33)] bg-[var(--orange-soft,rgba(255,122,51,0.12))] text-xs font-mono font-semibold text-[var(--orange-deep,#FF945A)] hover:bg-[var(--orange,#FF7A33)] hover:text-[var(--paper-white,#07090e)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Open 3D Lab</span>
            </button>
          ) : (
            <a
              href={`/labs/ac-circuits-resonance/index.html?layout=${layout}&theme=${theme}`}
              target="_blank"
              rel="noopener noreferrer"
              className="no-fg-link min-h-[36px] sm:min-h-[30px] px-2.5 rounded-md border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] text-xs font-mono font-medium text-[var(--ink,#f4f4f5)] hover:border-[var(--orange,#FF7A33)] hover:text-[var(--orange,#FF7A33)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Full Screen</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          )}
        </div>
      </div>

      {/* Same-Origin Inkworks 3D Interactive Drafting Sheet */}
      <div
        className={`w-full ${heightClass} relative transition-colors ${
          theme === "cyber" ? "bg-[#0d1117]" : "bg-[#f5eedc]"
        }`}
      >
        <iframe
          ref={iframeRef}
          key={layout}
          src={src}
          onLoad={handleLoad}
          title="Unit 02: Single-Phase AC Circuits and Resonance Interactive 3D Inkworks Lab"
          className="w-full h-full border-0"
          allow="autoplay; fullscreen"
          loading="lazy"
        />
      </div>
    </div>
  );
}
