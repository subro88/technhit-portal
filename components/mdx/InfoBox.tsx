"use client";

import React from "react";
import { AlertCircle, Info, AlertTriangle, ShieldCheck, Lightbulb } from "lucide-react";

interface InfoBoxProps {
  title?: string;
  type?: "note" | "tip" | "warning" | "success" | "danger";
  children: React.ReactNode;
}

export default function InfoBox({
  title = "Notice",
  type = "note",
  children,
}: InfoBoxProps) {
  const getStyles = () => {
    switch (type) {
      case "tip":
        return {
          border: "border-[var(--green,#10B981)]/50",
          bg: "bg-[var(--green-soft,rgba(16,185,129,0.12))]",
          titleColor: "text-[var(--green-deep,#34D399)]",
          icon: <Lightbulb className="w-4 h-4 text-[var(--green,#10B981)] shrink-0" />,
        };
      case "warning":
        return {
          border: "border-[var(--orange,#F59E0B)]/50",
          bg: "bg-[var(--orange-soft,rgba(245,158,11,0.12))]",
          titleColor: "text-[var(--orange-deep,#FBBF24)]",
          icon: <AlertTriangle className="w-4 h-4 text-[var(--orange,#F59E0B)] shrink-0" />,
        };
      case "success":
        return {
          border: "border-[var(--green,#10B981)]/50",
          bg: "bg-[var(--green-soft,rgba(16,185,129,0.12))]",
          titleColor: "text-[var(--green-deep,#34D399)]",
          icon: <ShieldCheck className="w-4 h-4 text-[var(--green,#10B981)] shrink-0" />,
        };
      case "danger":
        return {
          border: "border-red-600/50",
          bg: "bg-red-500/10",
          titleColor: "text-red-700 dark:text-red-400",
          icon: <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />,
        };
      case "note":
      default:
        return {
          border: "border-[var(--ink-faint,#374151)]",
          bg: "bg-[var(--paper-warm,rgba(0,245,212,0.08))]",
          titleColor: "text-[var(--ink,#00F5D4)]",
          icon: <Info className="w-4 h-4 text-[var(--orange,#00F5D4)] shrink-0" />,
        };
    }
  };

  const style = getStyles();

  return (
    <div className={`my-6 p-4 sm:p-5 rounded-xl border ${style.border} ${style.bg} transition-colors`}>
      <div className="flex items-center gap-2 mb-2 font-mono text-xs font-bold uppercase tracking-wider">
        {style.icon}
        <span className={style.titleColor}>{title}</span>
      </div>
      <div className="text-sm sm:text-[15px] text-[var(--ink,#d4d4d8)] leading-relaxed font-newsreader">{children}</div>
    </div>
  );
}
