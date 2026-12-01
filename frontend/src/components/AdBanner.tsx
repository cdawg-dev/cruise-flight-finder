"use client";

import React from "react";
import { Sparkles, ShieldCheck, ExternalLink } from "lucide-react";

interface AdBannerProps {
  slotId?: string;
  variant?: "horizontal" | "card";
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  slotId = "default-banner",
  variant = "horizontal",
  className = ""
}) => {
  return (
    <div
      className={`my-6 mx-auto w-full max-w-5xl rounded-2xl border border-slate-200/90 bg-gradient-to-r from-amber-50/70 via-sky-50/40 to-slate-50 p-4 relative overflow-hidden shadow-xs ${className}`}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
            <Sparkles className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-sm">
                Travel Sponsor & Deals
              </span>
              <span className="text-xs text-slate-400">#Ad #{slotId}</span>
            </div>
            <p className="text-sm font-semibold text-slate-800 mt-0.5">
              Lock in travel insurance & discounted cruise shore excursions
            </p>
            <p className="text-xs text-slate-500">
              Compare 20+ top providers for port cancellations, flight delays & medical coverage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://travel.pakiki.net"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm transition-all"
          >
            <span>Compare Travel Insurance</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>

      <div className="mt-2 text-[10px] text-slate-400 flex items-center gap-1 justify-end">
        <ShieldCheck className="w-3 h-3 text-emerald-600" />
        <span>Verified partner offers via travel.pakiki.net</span>
      </div>
    </div>
  );
};
