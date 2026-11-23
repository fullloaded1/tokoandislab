import React from "react";
import Link from "next/link";
import { Zap, ArrowRight } from "lucide-react";

export interface AntiIndentBadgeProps {
  variant?: "compact" | "card" | "banner";
  className?: string;
  showConsultText?: boolean;
}

export default function AntiIndentBadge({
  variant = "compact",
  className = "",
  showConsultText = false,
}: AntiIndentBadgeProps) {
  if (variant === "banner") {
    return (
      <Link
        href="/ready-stock"
        className={`group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 rounded-xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 px-4 py-2.5 sm:px-5 sm:py-3 text-white border border-emerald-500/30 shadow-sm hover:border-emerald-400/60 hover:shadow-md transition-all duration-200 ${className}`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 font-black tracking-tight text-xs text-emerald-300 shrink-0">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <Zap className="h-3.5 w-3.5 fill-emerald-300" />
            </span>
            <span>KLUB ANTI INDENT</span>
          </div>
          <div className="hidden sm:block h-4 w-px bg-emerald-600/50" />
          <span className="text-xs sm:text-sm font-medium text-emerald-50">
            Barang ADA, Langsung Bisa. Siap Kirim &amp; Dokumen SPJ Lengkap.
          </span>
        </div>
        {showConsultText && (
          <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-emerald-300 font-bold group-hover:text-white transition-colors shrink-0">
            <span>Ngobrol Kebutuhan Gampang</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        )}
      </Link>
    );
  }

  if (variant === "card") {
    return (
      <div
        className={`flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 text-[11px] font-black text-emerald-800 shadow-2xs ${className}`}
        title="Anti Indent Club — Barang ADA, Langsung Bisa"
      >
        <Zap className="h-3 w-3 text-emerald-600 fill-emerald-600 shrink-0" />
        <span>Anti Indent Club</span>
        <span className="text-emerald-600 font-medium hidden xs:inline">• Ready</span>
      </div>
    );
  }

  // compact default
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg bg-emerald-100/90 border border-emerald-300/80 px-2 py-0.5 text-[10px] font-extrabold text-emerald-900 tracking-tight shadow-2xs ${className}`}
      title="Klub Anti Indent: stock ready, ngobrol kebutuhan gampang."
    >
      <Zap className="h-2.5 w-2.5 text-emerald-700 fill-emerald-700 shrink-0" />
      <span>Anti Indent Club</span>
    </span>
  );
}
