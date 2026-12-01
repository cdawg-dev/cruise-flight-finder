"use client";

import React from "react";
import dynamic from "next/dynamic";
import { ItineraryPort } from "@/types";
import { Loader2 } from "lucide-react";

interface CruiseMapProps {
  itineraryPorts: ItineraryPort[];
  embarkPort: string;
  disembarkPort: string;
}

// Dynamically load Leaflet on the client side only (prevents SSR 'window is not defined' errors)
const LeafletCruiseMap = dynamic(() => import("./LeafletCruiseMap"), {
  ssr: false,
  loading: () => (
    <div className="bg-slate-900 rounded-xl border border-slate-800 h-72 w-full flex flex-col items-center justify-center text-slate-400 gap-2 mb-4">
      <Loader2 className="w-6 h-6 text-sky-500 animate-spin" />
      <span className="text-xs font-medium">Loading Interactive Nautical Route Map...</span>
    </div>
  )
});

export const CruiseMap: React.FC<CruiseMapProps> = (props) => {
  return <LeafletCruiseMap {...props} />;
};
