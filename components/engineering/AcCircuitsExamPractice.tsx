"use client";

import React, { useMemo, useState } from "react";
import katex from "katex";
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  HelpCircle,
  Printer,
  RotateCcw,
  XCircle,
} from "lucide-react";

interface NumericalProblem {
  id: string;
  marks: string;
  topic: string;
  title: string;
  statement: string;
  given: string[];
  steps: { label: string; math: string; note: string }[];
  finalAnswer: string;
}

interface ExamQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface FormulaItem {
  label: string;
  tex: string;
  note: string;
}

const WORKED_NUMERICALS: NumericalProblem[] = [
  {
    id: "num-series-rlc",
    marks: "5 MARKS",
    topic: "Series RLC",
    title: "Impedance, Current & Power Factor at 50 Hz",
    statement:
      "A series RLC circuit with R = 10 Ω, L = 100 mH, and C = 100 µF is connected across a 230 V, 50 Hz single-phase Indian mains supply. Calculate X_L, X_C, |Z|, I, phase angle θ, and power factor.",
    given: ["V = 230 V RMS", "f = 50 Hz", "R = 10 Ω", "L = 0.1 H", "C = 100 µF = 10⁻⁴ F"],
    steps: [
      {
        label: "1. Inductive reactance X_L",
        math: "X_L = 2\\pi f L = 2\\pi (50)(0.1) = 31.42\\,\\Omega",
        note: "Inductor opposes AC proportionally to frequency.",
      },
      {
        label: "2. Capacitive reactance X_C",
        math: "X_C = \\frac{1}{2\\pi f C} = \\frac{1}{2\\pi (50)(10^{-4})} = 31.83\\,\\Omega",
        note: "Almost cancels X_L because 50 Hz sits right near resonance.",
      },
      {
        label: "3. Net impedance |Z| and angle θ",
        math: "|Z| = \\sqrt{10^2 + (31.42 - 31.83)^2} = 10.01\\,\\Omega, \\quad \\theta = \\tan^{-1}\\!\\left(\\frac{-0.41}{10}\\right) = -2.38^\\circ",
        note: "Negative θ indicates slightly capacitive (leading) circuit.",
      },
      {
        label: "4. Supply current & power factor",
        math: "I = \\frac{V}{|Z|} = \\frac{230}{10.01} = 22.98\\,\\text{A}, \\quad \\cos\\phi = \\frac{R}{|Z|} = 0.999\\;(\\text{leading})",
        note: "Check these exact numbers inside the 3D Lab's default 50 Hz mains preset.",
      },
    ],
    finalAnswer: "X_L = 31.42 Ω · X_C = 31.83 Ω · |Z| = 10.01 Ω · I = 22.98 A · PF = 0.999 leading",
  },
  {
    id: "num-pf-correction",
    marks: "5 MARKS",
    topic: "Power Triangle",
    title: "Power Factor Correction Capacitor Bank",
    statement:
      "An inductive factory load on 230 V, 50 Hz mains consumes 4 kW at 0.6 lagging power factor. Find the kVAR rating and capacitance C needed in parallel to improve the power factor to 0.95 lagging.",
    given: ["P = 4000 W", "V = 230 V", "f = 50 Hz", "cos φ₁ = 0.60 lag", "cos φ₂ = 0.95 lag"],
    steps: [
      {
        label: "1. Find initial and target phase angles",
        math: "\\phi_1 = \\cos^{-1}(0.6) = 53.13^\\circ \\Rightarrow \\tan\\phi_1 = 1.333 \\qquad \\phi_2 = \\cos^{-1}(0.95) = 18.19^\\circ \\Rightarrow \\tan\\phi_2 = 0.329",
        note: "Capacitor bank supplies leading reactive power while active power P stays 4 kW.",
      },
      {
        label: "2. Required capacitor reactive power Q_c",
        math: "Q_c = P(\\tan\\phi_1 - \\tan\\phi_2) = 4000(1.333 - 0.329) = 4018.6\\,\\text{VAR} \\approx 4.02\\,\\text{kVAR}",
        note: "Removes the unnecessary 'foam' from the power glass.",
      },
      {
        label: "3. Equivalent parallel capacitance C",
        math: "C = \\frac{Q_c}{2\\pi f V^2} = \\frac{4018.6}{2\\pi(50)(230)^2} = 241.8\\,\\mu\\text{F}",
        note: "Notice Q_c scales with V² — always use RMS supply voltage.",
      },
    ],
    finalAnswer: "Q_c ≈ 4.02 kVAR · C ≈ 241.8 µF",
  },
  {
    id: "num-parallel-y",
    marks: "4 MARKS",
    topic: "Parallel Admittance",
    title: "Branch Currents & Total Admittance Y",
    statement:
      "Three pure branches — R = 20 Ω, X_L = 25 Ω, and X_C = 50 Ω — are connected in parallel across a 200 V, 50 Hz supply. Calculate Y in rectangular form, |Y|, total current I, and power factor.",
    given: ["V = 200 V", "R = 20 Ω", "X_L = 25 Ω", "X_C = 50 Ω"],
    steps: [
      {
        label: "1. Compute conductance G and susceptances B_L, B_C",
        math: "G = \\frac{1}{20} = 0.05\\,\\text{S}, \\quad B_L = \\frac{1}{25} = 0.04\\,\\text{S}, \\quad B_C = \\frac{1}{50} = 0.02\\,\\text{S}",
        note: "All branch voltages equal 200 V, so admittances simply add.",
      },
      {
        label: "2. Net admittance Y and magnitude |Y|",
        math: "Y = G + j(B_C - B_L) = 0.05 - j0.02\\,\\text{S}, \\quad |Y| = \\sqrt{0.05^2 + 0.02^2} = 0.05385\\,\\text{S}",
        note: "Negative j-term means inductive (lagging) net current because B_L > B_C.",
      },
      {
        label: "3. Branch currents, total current I & PF",
        math: "I_R = 10\\,\\text{A},\\; I_L = 8\\,\\text{A},\\; I_C = 4\\,\\text{A} \\Rightarrow I = V|Y| = 10.77\\,\\text{A}, \\quad \\cos\\phi = \\frac{G}{|Y|} = 0.928\\;(\\text{lagging})",
        note: "Vector check: √(10² + (4 − 8)²) = √116 = 10.77 A.",
      },
    ],
    finalAnswer: "Y = 0.05 − j0.02 S (53.85 mS) · I = 10.77 A · PF = 0.928 lagging",
  },
  {
    id: "num-resonance",
    marks: "5 MARKS",
    topic: "Resonance & Q",
    title: "Resonant Frequency, Q-Factor, Bandwidth & Coil Voltage",
    statement:
      "Using R = 10 Ω, L = 100 mH, C = 100 µF across V = 230 V, determine resonant frequency fᵣ, Quality Factor Q, half-power bandwidth BW, and voltage across the inductor V_L at resonance.",
    given: ["R = 10 Ω", "L = 0.1 H", "C = 10⁻⁴ F", "V = 230 V"],
    steps: [
      {
        label: "1. Resonant frequency fᵣ",
        math: "f_r = \\frac{1}{2\\pi\\sqrt{LC}} = \\frac{1}{2\\pi\\sqrt{0.1 \\times 10^{-4}}} = 50.33\\,\\text{Hz}",
        note: "At fᵣ, X_L = X_C so impedance collapses to pure resistance Z = R.",
      },
      {
        label: "2. Quality factor Q and bandwidth BW",
        math: "Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}} = \\frac{1}{10}\\sqrt{\\frac{0.1}{10^{-4}}} = 3.16, \\quad BW = \\frac{f_r}{Q} = \\frac{50.33}{3.16} = 15.92\\,\\text{Hz}",
        note: "Half-power points (0.707 I_max): f₁ ≈ 42.37 Hz, f₂ ≈ 58.29 Hz.",
      },
      {
        label: "3. Voltage magnification across L at fᵣ",
        math: "I_{\\max} = \\frac{230}{10} = 23.0\\,\\text{A}, \\quad V_L = Q \\cdot V = 3.16 \\times 230 = 727.3\\,\\text{V}",
        note: "V_L and V_C exceed supply voltage — insulation rating matters in lab rigs!",
      },
    ],
    finalAnswer: "fᵣ = 50.33 Hz · Q = 3.16 · BW = 15.92 Hz · V_L = 727.3 V",
  },
];

const EXAM_MCQS: ExamQuestion[] = [
  {
    id: "q1",
    topic: "j-Operator",
    question: "Multiplying any AC phasor by j² rotates it by what angle?",
    options: ["+90° counter-clockwise", "+180° (lands on −1)", "−90° clockwise", "0° (no rotation)"],
    correctIndex: 1,
    explanation: "Each multiplication by j rotates a phasor +90° CCW. Two turns give +180°, so j² = −1.",
  },
  {
    id: "q2",
    topic: "Complex Form",
    question: "Which complex impedance representation is fastest for multiplying or dividing voltages and impedances?",
    options: ["Rectangular (R + jX)", "Polar (|Z|∠θ)", "Conductance only (G)", "Instantaneous v(t)"],
    correctIndex: 1,
    explanation: "In polar form, multiply magnitudes and add angles; divide magnitudes and subtract angles.",
  },
  {
    id: "q3",
    topic: "Series RL",
    question: "In a pure series RL circuit, how does circuit current I relate to supply voltage V?",
    options: ["I leads V by θ", "I is strictly in phase with V", "I lags V by θ (lagging PF)", "I is always zero"],
    correctIndex: 2,
    explanation: "Inductance opposes change in current, so voltage tilts upward (+θ) and current lags behind voltage.",
  },
  {
    id: "q4",
    topic: "Power Triangle",
    question: "In the cold drink analogy for AC power, what does the fizzy foam on top represent?",
    options: [
      "Active Power P (kW) doing real mechanical work",
      "Reactive Power Q (kVAR) oscillating between L and C",
      "Apparent Power S (kVA) total rating",
      "Ohmic copper loss I²R",
    ],
    correctIndex: 1,
    explanation: "Foam occupies glass capacity without quenching thirst—just like reactive power Q occupies kVA capacity without doing net work.",
  },
  {
    id: "q5",
    topic: "Parallel AC",
    question: "What is the SI unit of Admittance Y = 1 / Z?",
    options: ["Ohm (Ω)", "Henry (H)", "Siemens (S)", "Farad (F)"],
    correctIndex: 2,
    explanation: "Admittance (and both conductance G and susceptance B) are measured in Siemens [S] (historically mho ℧).",
  },
  {
    id: "q6",
    topic: "Parallel AC",
    question: "For a parallel RLC circuit, what is the correct rectangular formula for total admittance Y?",
    options: ["Y = R + j(X_L − X_C)", "Y = G + j(B_C − B_L)", "Y = G + j(B_L − B_C)", "Y = 1 / R + jX_L"],
    correctIndex: 1,
    explanation: "Inverting jX_L gives −j/X_L = −jB_L, and inverting −jX_C gives +j/X_C = +jB_C, so Y = G + j(B_C − B_L).",
  },
  {
    id: "q7",
    topic: "Series Resonance",
    question: "At series resonance (f = fᵣ), what happens to total impedance Z and line current I?",
    options: [
      "Z is maximum, I is minimum (rejector)",
      "Z is zero, I is infinite",
      "Z = R (minimum), I = V/R (maximum, acceptor)",
      "Z = X_L, cos φ = 0",
    ],
    correctIndex: 2,
    explanation: "X_L and X_C cancel at fᵣ, reducing Z to pure R (minimum) and driving current to its peak V/R at unity PF.",
  },
  {
    id: "q8",
    topic: "Bandwidth & Q",
    question: "If circuit resistance R in a series RLC circuit is doubled (with L and C fixed), how do Q-factor and bandwidth BW change?",
    options: [
      "Q doubles, BW halves",
      "Q halves, BW doubles (flatter curve)",
      "Both Q and BW remain unchanged",
      "fᵣ doubles",
    ],
    correctIndex: 1,
    explanation: "Q = (1/R)√(L/C) is inversely proportional to R, while BW = fᵣ/Q = R/(2πL) doubles, making resonance less selective.",
  },
];

const FORMULA_SHEET: FormulaItem[] = [
  { label: "Angular & Reactance", tex: "\\omega = 2\\pi f, \\quad X_L = \\omega L, \\quad X_C = \\frac{1}{\\omega C}", note: "Units: rad/s, Ω" },
  { label: "j-Operator Rotation", tex: "j = \\sqrt{-1} \\equiv +90^\\circ, \\quad j^2 = -1, \\quad j^3 = -j", note: "CCW phasor turn" },
  { label: "Series RLC Impedance", tex: "Z = R + j(X_L - X_C) = |Z|\\angle\\theta", note: "Add in rect., ×/÷ in polar" },
  { label: "AC Power Triangle", tex: "S^2 = P^2 + Q^2, \\quad P = VI\\cos\\phi, \\quad Q = VI\\sin\\phi", note: "kVA, kW, kVAR" },
  { label: "PF Correction Cap", tex: "Q_c = P(\\tan\\phi_1 - \\tan\\phi_2), \\quad C = \\frac{Q_c}{2\\pi f V^2}", note: "Parallel bank across load" },
  { label: "Parallel Admittance", tex: "Y = \\frac{1}{Z} = G + j(B_C - B_L), \\quad I = V \\cdot Y", note: "Unit: Siemens [S]" },
  { label: "Resonant Frequency", tex: "f_r = \\frac{1}{2\\pi\\sqrt{LC}}, \\quad \\cos\\phi = 1", note: "Series acceptor & parallel rejector" },
  { label: "Q-Factor & Bandwidth", tex: "Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}}, \\quad BW = f_2 - f_1 = \\frac{f_r}{Q}", note: "Half-power at 0.707 I_max" },
];

function Tex({ formula, display = false }: { formula: string; display?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, { displayMode: display, throwOnError: false });
    } catch {
      return formula;
    }
  }, [formula, display]);

  return (
    <span
      className={display ? "block overflow-x-auto py-1" : "inline-block align-baseline"}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default function AcCircuitsExamPractice() {
  const [openNumerical, setOpenNumerical] = useState<string>("num-series-rlc");
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = EXAM_MCQS.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (answers[questionId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const resetQuiz = () => setAnswers({});

  return (
    <div className="space-y-10">
      {/* Section 1: 4 Worked Indian 50 Hz Numericals */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--ink-faint,#374151)] pb-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--orange,#FF7A33)] font-bold">
              <Calculator className="w-3.5 h-3.5" />
              <span>Section 01 · Indian 50 Hz Mains</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-grotesk text-[var(--ink,#f4f4f5)] mt-1">
              Worked Exam Numericals (Step-by-Step)
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--ink-soft,#a1a1aa)]">
            4 high-frequency university problems
          </span>
        </div>

        <div className="space-y-3">
          {WORKED_NUMERICALS.map((num) => {
            const isOpen = openNumerical === num.id;
            return (
              <article
                key={num.id}
                className="rounded-xl border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenNumerical(isOpen ? "" : num.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--paper-warm,#161b22)] transition-colors cursor-pointer min-h-[56px]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] mb-1">
                      <span className="px-2 py-0.5 rounded border border-[var(--orange,#FF7A33)]/50 bg-[var(--orange-soft,rgba(255,122,51,0.1))] text-[var(--orange-deep,#FF945A)] font-bold">
                        {num.topic}
                      </span>
                      <span className="text-[var(--ink-soft,#a1a1aa)]">{num.marks}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold font-grotesk text-[var(--ink,#f4f4f5)]">
                      {num.title}
                    </h3>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[var(--orange,#FF7A33)] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[var(--ink-soft,#a1a1aa)] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-[var(--ink-trace,rgba(255,255,255,0.1))] space-y-4">
                    <p className="text-[15px] sm:text-base font-newsreader leading-relaxed text-[var(--ink,#f4f4f5)]">
                      {num.statement}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {num.given.map((g) => (
                        <span
                          key={g}
                          className="font-mono text-xs px-2.5 py-1 rounded bg-[var(--paper-warm,#161b22)] border border-[var(--ink-trace,rgba(255,255,255,0.12))] text-[var(--ink,#f4f4f5)]"
                        >
                          {g}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-3">
                      {num.steps.map((step) => (
                        <div
                          key={step.label}
                          className="rounded-lg border border-[var(--ink-trace,rgba(255,255,255,0.1))] bg-[var(--paper,#07090e)] p-3.5 space-y-1.5"
                        >
                          <div className="font-mono text-xs font-semibold text-[var(--orange-deep,#FF945A)]">
                            {step.label}
                          </div>
                          <div className="text-[var(--ink,#f4f4f5)] text-sm sm:text-base">
                            <Tex formula={step.math} display />
                          </div>
                          <p className="text-xs sm:text-sm font-newsreader text-[var(--ink-2,#d4d4d8)]">
                            {step.note}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border-l-4 border-[var(--green,#10B981)] bg-[var(--green-soft,rgba(16,185,129,0.1))] px-4 py-3 font-mono text-xs sm:text-sm font-semibold text-[var(--ink,#f4f4f5)]">
                      Answer: {num.finalAnswer}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: 8 Unit 02 Exam MCQs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--ink-faint,#374151)] pb-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--orange,#FF7A33)] font-bold">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Section 02 · Self-Check</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-grotesk text-[var(--ink,#f4f4f5)] mt-1">
              Unit 02 Exam MCQ Practice (8 Questions)
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-md border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] text-[var(--ink,#f4f4f5)]">
              Score: {correctCount} / {EXAM_MCQS.length} ({answeredCount} answered)
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={resetQuiz}
                className="min-h-[40px] px-3 rounded-md border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] hover:border-[var(--orange,#FF7A33)] text-xs font-mono text-[var(--ink,#f4f4f5)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {EXAM_MCQS.map((q, qIdx) => {
            const picked = answers[q.id];
            const isAnswered = picked !== undefined;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[var(--orange-deep,#FF945A)] font-bold">
                    Q{String(qIdx + 1).padStart(2, "0")} · {q.topic}
                  </span>
                  {isAnswered && (
                    picked === q.correctIndex ? (
                      <span className="inline-flex items-center gap-1 text-[var(--green,#10B981)] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[var(--orange-deep,#e5482f)] font-bold">
                        <XCircle className="w-3.5 h-3.5" /> Review
                      </span>
                    )
                  )}
                </div>

                <h3 className="text-base font-semibold font-grotesk text-[var(--ink,#f4f4f5)] leading-snug">
                  {q.question}
                </h3>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isCorrect = q.correctIndex === optIdx;
                    let cls =
                      "border-[var(--ink-faint,#374151)] bg-[var(--paper,#07090e)] text-[var(--ink,#f4f4f5)] hover:border-[var(--ink,#f4f4f5)]";
                    if (isAnswered) {
                      if (isCorrect) {
                        cls =
                          "border-[var(--green,#10B981)] bg-[var(--green-soft,rgba(16,185,129,0.16))] text-[var(--ink,#f4f4f5)] font-semibold";
                      } else if (isPicked) {
                        cls =
                          "border-[var(--orange,#D75C2A)] bg-[var(--orange-soft,rgba(215,92,42,0.16))] text-[var(--ink,#f4f4f5)]";
                      } else {
                        cls = "border-[var(--ink-trace,rgba(255,255,255,0.08))] opacity-65 text-[var(--ink-2,#a1a1aa)]";
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-left text-sm transition-colors ${
                          isAnswered ? "cursor-default" : "cursor-pointer"
                        } ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <p className="mt-1 pt-3 border-t border-[var(--ink-trace,rgba(255,255,255,0.1))] text-xs sm:text-sm font-newsreader text-[var(--ink-2,#d4d4d8)] leading-relaxed">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Printable Formula Sheet */}
      <section className="print-sheet space-y-4 rounded-xl border border-[var(--ink-faint,#374151)] bg-[var(--paper-white,#0d1117)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink-faint,#374151)] pb-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--orange,#FF7A33)] font-bold">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Section 03 · Quick Revision</span>
            </div>
            <h2 className="text-2xl font-bold font-grotesk text-[var(--ink,#f4f4f5)] mt-0.5">
              Printable Unit 02 Formula Cheat-Sheet
            </h2>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print min-h-[44px] px-4 rounded-lg border border-[var(--ink,#f4f4f5)] bg-[var(--ink,#f4f4f5)] text-[var(--paper-white,#07090e)] hover:opacity-90 font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-opacity"
          >
            <Printer className="w-4 h-4" />
            <span>Print Formula Sheet</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FORMULA_SHEET.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[var(--ink-trace,rgba(255,255,255,0.12))] bg-[var(--paper,#07090e)] p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="uppercase tracking-wider font-bold text-[var(--orange-deep,#FF945A)]">
                  {item.label}
                </span>
                <span className="text-[var(--ink-soft,#a1a1aa)]">{item.note}</span>
              </div>
              <div className="text-sm sm:text-base text-[var(--ink,#f4f4f5)] pt-0.5">
                <Tex formula={item.tex} display />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
