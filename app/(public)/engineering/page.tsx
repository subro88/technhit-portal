import React from "react";
import Link from "next/link";
import { getPostsByCategory } from "@/lib/posts";
import { Zap, Cpu, Cog, Building2, ArrowRight, Compass } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering Hub | TechNHIT",
  description:
    "Interactive engineering discipline tracks featuring 3D Inkworks simulations, exam-focused theory notes, and worked numericals starting with Electrical Engineering.",
};

export const revalidate = 60;

export default function EngineeringHubPage() {
  const electricalCount = getPostsByCategory("engineering/electrical").length;

  const branches = [
    {
      slug: "electrical",
      name: "Electrical Engineering",
      status: "LIVE",
      countLabel: `${electricalCount} ${electricalCount === 1 ? "GUIDE" : "GUIDES"}`,
      href: "/engineering/electrical",
      description:
        "Single-phase AC circuits, j-operator phasors, impedance & power triangles, admittance Y, and series/parallel resonance with interactive 3D Inkworks labs.",
      icon: Zap,
      active: true,
    },
    {
      slug: "electronics",
      name: "Electronics & Comm",
      status: "COMING SOON",
      countLabel: "PLANNED",
      href: "#",
      description:
        "Semiconductors, op-amp active filters, BJT/MOSFET biasing, digital logic labs, and Fourier signal visualizations.",
      icon: Cpu,
      active: false,
    },
    {
      slug: "mechanical",
      name: "Mechanical Engineering",
      status: "COMING SOON",
      countLabel: "PLANNED",
      href: "#",
      description:
        "Thermodynamic cycles, slider-crank & four-stroke cutaways, beam bending diagrams, and fluid mechanics simulations.",
      icon: Cog,
      active: false,
    },
    {
      slug: "civil",
      name: "Civil Engineering",
      status: "COMING SOON",
      countLabel: "PLANNED",
      href: "#",
      description:
        "Shear force & bending moment interactive builders, truss load paths, and structural concrete fundamentals.",
      icon: Building2,
      active: false,
    },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
      <div className="p-8 rounded-2xl bg-[var(--paper-white,#0d1117)] border border-[var(--ink-faint,#1f2937)] shadow-2xl relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none text-[var(--ink,#e4e4e7)]">
          <Compass className="w-48 h-48" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--orange-soft,rgba(255,84,0,0.1))] border border-[var(--orange,#FF7A33)] text-[var(--orange,#FF7A33)] text-xs font-mono w-fit mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>ENGINEERING DISCIPLINES &amp; 3D DRAFTING LABS</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-grotesk text-[var(--ink,#f4f4f5)]">
            Engineering Field Guides
          </h1>
          <p className="text-sm sm:text-base font-newsreader italic text-[var(--ink-2,#a1a1aa)] mt-3 leading-relaxed">
            Interactive engineering drawing workbenches paired with plain-English exam notes and worked numericals. Start with Electrical Engineering below.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {branches.map((branch) => {
          const Icon = branch.icon;
          const cardInner = (
            <>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center ${
                      branch.active
                        ? "border-[var(--orange,#FF7A33)] bg-[var(--orange-soft,rgba(255,84,0,0.1))] text-[var(--orange,#FF7A33)]"
                        : "border-[var(--ink-faint,#27272a)] bg-transparent text-[var(--ink-soft,#71717a)]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[11px] font-mono px-2.5 py-1 rounded border ${
                      branch.active
                        ? "border-[var(--green,#2A7553)]/45 bg-[var(--green-soft,rgba(42,117,83,0.12))] text-[var(--green-deep,#34D399)] font-bold"
                        : "border-[var(--ink-faint,#27272a)] text-[var(--ink-soft,#71717a)]"
                    }`}
                  >
                    {branch.status} · {branch.countLabel}
                  </span>
                </div>

                <h2 className="text-xl font-bold font-grotesk text-[var(--ink,#f4f4f5)] group-hover:text-[var(--orange,#FF7A33)] transition-colors">
                  {branch.name}
                </h2>
                <p className="text-sm text-[var(--ink-soft,#a1a1aa)] font-newsreader mt-2 leading-relaxed">
                  {branch.description}
                </p>
              </div>

              <div className="flex items-center justify-between mt-6 pt-4 border-t border-[var(--ink-trace,rgba(255,255,255,0.1))] text-xs font-mono">
                <span
                  className={
                    branch.active
                      ? "text-[var(--orange,#FF7A33)] font-bold font-grotesk uppercase tracking-wider"
                      : "text-[var(--ink-soft,#71717a)] uppercase tracking-wider"
                  }
                >
                  {branch.active ? "EXPLORE ELECTRICAL" : "IN PREPARATION"}
                </span>
                {branch.active && (
                  <ArrowRight className="w-4 h-4 text-[var(--orange,#FF7A33)] group-hover:translate-x-1 transition-transform" />
                )}
              </div>
            </>
          );

          return branch.active ? (
            <Link
              key={branch.slug}
              href={branch.href}
              className="group p-6 rounded-2xl bg-[var(--paper-white,#0d1117)] border border-[var(--ink-faint,#1f2937)] hover:border-[var(--orange,#FF7A33)] hover:bg-[var(--paper-warm,#161b22)] transition-all flex flex-col justify-between shadow-lg"
            >
              {cardInner}
            </Link>
          ) : (
            <div
              key={branch.slug}
              className="p-6 rounded-2xl bg-[var(--paper-white,#0d1117)] border border-dashed border-[var(--ink-faint,#27272a)] opacity-70 flex flex-col justify-between"
            >
              {cardInner}
            </div>
          );
        })}
      </div>
    </div>
  );
}
