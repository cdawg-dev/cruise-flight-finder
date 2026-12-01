"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MatchedPackage, FilterState } from "@/types";
import { fetchMatchedPackages } from "@/lib/api";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { DealCard } from "@/components/DealCard";
import { AdBanner } from "@/components/AdBanner";
import { EmbedModal } from "@/components/EmbedModal";
import { Loader2, AlertCircle } from "lucide-react";

function CruiseFlightPlannerContent() {
  const searchParams = useSearchParams();
  const isEmbed = searchParams.get("embed") === "true";
  const initialAirport = searchParams.get("from")?.toUpperCase() || "SYD";

  const [packages, setPackages] = useState<MatchedPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    homeAirport: initialAirport,
    maxPricePerDay: null,
    minNights: null,
    maxNights: null,
    repositioningOnly: false,
    sortBy: "combined_per_day"
  });

  // Fetch or re-calculate packages when home airport changes
  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchMatchedPackages(filters.homeAirport, filters.maxPricePerDay, filters.minNights, filters.maxNights)
      .then((data) => {
        if (active) {
          setPackages(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error loading packages:", err);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters.homeAirport, filters.maxPricePerDay, filters.minNights, filters.maxNights]);

  // Client-side filtering & sorting
  const filteredPackages = useMemo(() => {
    let result = [...packages];

    // Filter by max cruise price per day
    if (filters.maxPricePerDay !== null) {
      result = result.filter((p) => p.cruise_price_per_day <= (filters.maxPricePerDay as number));
    }

    // Filter by min/max nights
    if (filters.minNights !== null) {
      result = result.filter((p) => p.duration_nights >= (filters.minNights as number));
    }
    if (filters.maxNights !== null) {
      result = result.filter((p) => p.duration_nights <= (filters.maxNights as number));
    }

    // Filter by repositioning only
    if (filters.repositioningOnly) {
      result = result.filter((p) => p.is_repositioning);
    }

    // Filter by departure port / closest embarkation point
    if (filters.departurePort) {
      const portQuery = filters.departurePort.toLowerCase();
      result = result.filter((p) =>
        p.embark_port.toLowerCase().includes(portQuery) ||
        p.embark_airport.toLowerCase() === portQuery
      );
    }

    // Sorting
    if (filters.sortBy === "combined_per_day") {
      result.sort((a, b) => a.combined_price_per_day - b.combined_price_per_day);
    } else if (filters.sortBy === "total_cost") {
      result.sort((a, b) => a.total_trip_cost - b.total_trip_cost);
    } else if (filters.sortBy === "cruise_per_day") {
      result.sort((a, b) => a.cruise_price_per_day - b.cruise_price_per_day);
    } else if (filters.sortBy === "date") {
      result.sort((a, b) => new Date(a.departure_date).getTime() - new Date(b.departure_date).getTime());
    }

    return result;
  }, [packages, filters]);

  return (
    <div className={`min-h-screen flex flex-col ${isEmbed ? "p-2 sm:p-4 bg-transparent" : "bg-slate-50"}`}>
      <Header onOpenEmbedModal={() => setIsEmbedModalOpen(true)} isEmbed={isEmbed} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {/* Hero headline if not embedded */}
        {!isEmbed && (
          <div className="mb-6 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Cheap Cruises Paired with Affordable Flights
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              A cruise fare is only cheap if the flights don't break the bank. We automatically find discounted repositioning cruises and calculate the true total trip cost from your home airport.
            </p>
          </div>
        )}

        {/* Filter Controls */}
        <FilterBar
          filters={filters}
          onChange={setFilters}
          resultCount={filteredPackages.length}
        />

        {/* Top AdSense / Sponsor Banner */}
        <AdBanner slotId="top-leaderboard" />

        {/* Loading State */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <Loader2 className="w-10 h-10 text-sky-600 animate-spin mb-3" />
            <h3 className="text-base font-bold text-slate-800">Calculating True Trip Packages...</h3>
            <p className="text-xs text-slate-500">Matching discounted cruise fares with Kiwi.com flight routes</p>
          </div>
        ) : filteredPackages.length === 0 ? (
          /* Empty State */
          <div className="py-16 px-4 bg-white rounded-2xl border border-slate-200 text-center max-w-md mx-auto my-8">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Cruise Deals Match Your Filters</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Try adjusting your max price per day or resetting the cruise duration filters.
            </p>
            <button
              onClick={() =>
                setFilters({
                  homeAirport: filters.homeAirport,
                  maxPricePerDay: null,
                  minNights: null,
                  maxNights: null,
                  repositioningOnly: false,
                  sortBy: "combined_per_day"
                })
              }
              className="px-4 py-2 text-xs font-bold bg-sky-600 text-white rounded-xl hover:bg-sky-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Deal Cards Grid / List */
          <div className="space-y-6">
            {filteredPackages.map((pkg, index) => (
              <React.Fragment key={pkg.cruise_id}>
                <DealCard pkg={pkg} />
                {/* Insert mid-feed AdSense banner after every 3 items */}
                {(index + 1) % 3 === 0 && index < filteredPackages.length - 1 && (
                  <AdBanner slotId={`feed-banner-${index + 1}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </main>

      {/* Footer & Affiliate Disclosures */}
      <footer className="mt-12 py-6 border-t border-slate-200 text-center text-xs text-slate-400 max-w-7xl mx-auto px-4 w-full">
        <p className="font-semibold text-slate-600 mb-1">
          Pakiki Cruise & Flight Planning Engine • travel.pakiki.net
        </p>
        <p className="text-[11px] max-w-2xl mx-auto text-slate-400">
          Disclosure: travel.pakiki.net is an independent travel portal. Flight estimates and bookings are powered via Kiwi.com (affiliate ID: pakiki_travel), and cruise bookings link to CruiseDirect / official cruise lines. We may earn an affiliate commission when you book through our links at no extra cost to you.
        </p>
      </footer>

      {/* Embed Modal for WordPress */}
      <EmbedModal isOpen={isEmbedModalOpen} onClose={() => setIsEmbedModalOpen(false)} />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
        </div>
      }
    >
      <CruiseFlightPlannerContent />
    </Suspense>
  );
}
