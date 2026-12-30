import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Cpu, Zap } from "lucide-react";
import AcCircuitsLabEmbed from "@/components/visual-lab/AcCircuitsLabEmbed";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Single-Phase AC Circuits & Resonance 3D Interactive Lab",
  description:
    "Interactive 5-lesson Inkworks 3D drafting workbench covering DC vs AC phasors, the j-operator, Series RLC impedance triangles, Power Factor cold drink analogy, Parallel Admittance Y, and Series vs Parallel Resonance.",
};

const QUICK_FORMULAS = [
  { label: "j-Operator", formula: "j = +90° CCW  |  j² = −1", accent: "text-cyber-cyan" },
  { label: "Series Impedance", formula: "Z = R + j(X_L − X_C)", accent: "text-cyber-emerald" },
  { label: "Power Triangle", formula: "S² = P² + Q²  |  cos φ = P / S", accent: "text-cyber-amber" },
  { label: "Admittance (Parallel)", formula: "Y = 1 / Z = G + j(B_C − B_L)  [S]", accent: "text-cyber-cyan" },
  { label: "Resonant Frequency", formula: "fᵣ = 1 / (2π√LC)  |  cos φ = 1", accent: "text-cyber-emerald" },
  { label: "Bandwidth & Q-Factor", formula: "BW = f₂ − f₁ = fᵣ / Q", accent: "text-cyber-amber" },
];

export default function AcCircuitsResonanceLabPage() {
  return (
    <div className="space-y-8 max-w-[1440px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/visual-lab"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--ink-soft,#a1a1aa)] hover:text-[var(--orange,#FF7A33)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>BACK TO VISUAL LAB</span>
        </Link>

          <Link
            href="/engineering/electrical/single-phase-ac-circuits-and-resonance"
            className="no-fg-link inline-flex items-center gap-1.5 text-xs font-mono text-[var(--orange-deep,#34D399)] hover:underline min-h-[36px]"
          >
          <BookOpen className="w-3.5 h-3.5" />
          <span>OPEN COMPANION BLOG &amp; WORKED NUMERICAL</span>
        </Link>
      </div>

      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--green-soft,rgba(16,185,129,0.12))] border border-[var(--green,#2A7553)]/40 text-[var(--green-deep,#34D399)] text-xs font-mono font-bold">
          <Zap className="w-3.5 h-3.5" />
          <span>LAB 04 · UNIT 02 · 15 MARKS EXAM WORKBENCH</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold font-grotesk text-[var(--ink,#f4f4f5)]">
          Single-Phase AC Circuits &amp; Resonance (Interactive 3D Lab)
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-2,#a1a1aa)] font-newsreader max-w-3xl leading-relaxed">
          Drag to orbit the Inkworks 3D drafting diagrams, switch across all 5 lessons, sweep frequency{" "}
          <code className="font-mono">f</code> alongside{" "}
          <code className="font-mono">R / L / C</code> sliders, test yourself with the built-in Quiz, or turn on the narrated Guided Audio Tour synced to Indian 50 Hz mains values.
        </p>
      </div>

      <AcCircuitsLabEmbed initialLayout="sheet" heightClass="h-[800px]" showArticleLink={false} />

      {/* Exam Formula Quick Reference */}
      <section className="rounded-2xl border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-mono font-bold text-[var(--ink,#f4f4f5)]">
          <Cpu className="w-4 h-4 text-[var(--orange,#FF7A33)]" />
          <span>UNIT 02 QUICK FORMULA SHEET (15 MARKS)</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {QUICK_FORMULAS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--ink-trace,rgba(255,255,255,0.12))] bg-[var(--paper,#07090e)] p-4 space-y-1"
            >
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-soft,#a1a1aa)]">
                {item.label}
              </div>
              <div className="text-sm font-mono font-bold text-[var(--ink,#f4f4f5)]">
                {item.formula}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
