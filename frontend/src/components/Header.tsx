"use client";

import React from "react";
import { Ship, Plane, Code2, Compass } from "lucide-react";

interface HeaderProps {
  onOpenEmbedModal: () => void;
  isEmbed?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onOpenEmbedModal, isEmbed = false }) => {
  if (isEmbed) {
    // When embedded inside WordPress iframe, render a compact branded bar
    return (
      <header className="py-2 px-4 mb-4 bg-white border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <Ship className="w-4 h-4 text-sky-600" />
          <span>Pakiki Cruise & Flight Deals</span>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <Plane className="w-3.5 h-3.5 text-amber-500" />
          <span>Live Kiwi & Cruise Direct Rates</span>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-100">
            <Compass className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Pakiki Cruise + Flight Tool
              </h1>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                True Cost Finder
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Calculate total trip cost by pairing cheap cruise fares with return flights
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://travel.pakiki.net"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center text-xs font-medium text-slate-600 hover:text-sky-600 transition-colors"
          >
            ← Back to travel.pakiki.net
          </a>
          <button
            onClick={onOpenEmbedModal}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all border border-slate-200"
            title="Get WordPress iframe embed code"
          >
            <Code2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Embed on WordPress</span>
          </button>
        </div>
      </div>
    </header>
  );
};
