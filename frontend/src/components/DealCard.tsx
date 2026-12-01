"use client";

import React, { useState } from "react";
import { MatchedPackage } from "@/types";
import { CruiseMap } from "@/components/CruiseMap";
import {
  Ship,
  Plane,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Anchor,
  Clock,
  Sparkles,
  MapPin,
  CheckCircle2
} from "lucide-react";

interface DealCardProps {
  pkg: MatchedPackage;
}

export const DealCard: React.FC<DealCardProps> = ({ pkg }) => {
  const [showItinerary, setShowItinerary] = useState(false);

  const { flights } = pkg;
  const isSuperDeal = pkg.cruise_price_per_day <= 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
      {/* Top Header Banner */}
      <div className="bg-slate-900 text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400">
            <Ship className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-300">{pkg.cruise_line}</span>
              <span className="text-slate-500 text-xs">•</span>
              <h3 className="text-sm font-bold text-white tracking-tight">{pkg.ship_name}</h3>
            </div>
            {pkg.cruise_theme && (
              <p className="text-[11px] text-sky-300 flex items-center gap-1 font-medium">
                <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{pkg.cruise_theme}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {pkg.is_repositioning ? (
            <span className="text-[11px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
              Repositioning Route
            </span>
          ) : (
            <span className="text-[11px] font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-400/30 px-2.5 py-0.5 rounded-full">
              Round-Trip
            </span>
          )}
          <span className="text-xs font-semibold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700">
            {pkg.duration_nights} Nights
          </span>
        </div>
      </div>

      {/* Main Card Content Grid */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 items-start">
        {/* Left Column: Cruise Route & Dates (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between h-full border-b lg:border-b-0 lg:border-r border-slate-100 pb-4 lg:pb-0 lg:pr-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Cruise Itinerary
              </span>
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {pkg.departure_date} → {pkg.arrival_date}
              </span>
            </div>

            {/* Port Timeline Visual */}
            <div className="space-y-3 relative pl-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              <div className="relative">
                <div className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white" />
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span>{pkg.embark_port}</span>
                  <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-sm">
                    {pkg.embark_airport}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">Embarkation Port</div>
              </div>

              <div className="relative">
                <div className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-sky-500 ring-4 ring-white" />
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span>{pkg.disembark_port}</span>
                  <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-sm">
                    {pkg.disembark_airport}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">Disembarkation Port</div>
              </div>
            </div>

            {pkg.itinerary_ports && pkg.itinerary_ports.length > 0 && (
              <button
                onClick={() => setShowItinerary(!showItinerary)}
                className="mt-4 text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 transition-colors"
              >
                <span>{showItinerary ? "Hide Ports of Call" : `View ${pkg.itinerary_ports.length} Port Stops`}</span>
                {showItinerary ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          {/* Cruise Price Breakdown */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Cruise Fare Alone</span>
              <span className="text-base font-extrabold text-slate-900">${pkg.cruise_price_total.toLocaleString()}</span>
              <span className="text-xs text-slate-500"> /person</span>
            </div>
            <div className="text-right">
              <span
                className={`inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg border ${
                  isSuperDeal
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                ${pkg.cruise_price_per_day.toFixed(2)} / night
              </span>
            </div>
          </div>
        </div>

        {/* Middle Column: Paired Flights Breakdown (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between h-full border-b lg:border-b-0 lg:border-r border-slate-100 pb-4 lg:pb-0 lg:pr-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Plane className="w-3.5 h-3.5 text-sky-600" />
                <span>Paired Flights (from {pkg.home_airport})</span>
              </span>
              <span className="text-[11px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-sm">
                Kiwi.com
              </span>
            </div>

            {/* Outbound Leg */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 mb-2.5">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-slate-700 flex items-center gap-1">
                  <span>🛫 Outbound:</span>
                  <span className="font-mono text-sky-700">{flights.outbound.origin} → {flights.outbound.destination}</span>
                </span>
                <span className="font-extrabold text-slate-900">
                  {flights.outbound.price_usd > 0 ? `$${flights.outbound.price_usd}` : "FREE (Local)"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Date: {flights.outbound.date} (Arrives 1d early)</span>
                <span className="truncate max-w-[120px] text-slate-400">{flights.outbound.airline}</span>
              </div>
            </div>

            {/* Return Leg */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-slate-700 flex items-center gap-1">
                  <span>🛬 Return:</span>
                  <span className="font-mono text-sky-700">{flights.return.origin} → {flights.return.destination}</span>
                </span>
                <span className="font-extrabold text-slate-900">
                  {flights.return.price_usd > 0 ? `$${flights.return.price_usd}` : "FREE (Local)"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Date: {flights.return.date} (Departs after dock)</span>
                <span className="truncate max-w-[120px] text-slate-400">{flights.return.airline}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Estimated Flights Subtotal:</span>
            <span className="font-extrabold text-slate-800">${flights.total_flight_cost.toLocaleString()}</span>
          </div>
        </div>

        {/* Right Column: Combined True Cost & CTA Buttons (3 cols) */}
        <div className="lg:col-span-3 flex flex-col justify-between h-full bg-gradient-to-b from-sky-50/60 to-slate-50/80 border border-sky-100 rounded-xl p-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800 bg-sky-100 px-2 py-0.5 rounded-sm inline-block mb-1">
              True Total Trip Cost
            </span>
            <div className="mt-1">
              <div className="text-2xl font-black text-slate-900 tracking-tight">
                ${pkg.total_trip_cost.toLocaleString()}
                <span className="text-xs font-semibold text-slate-500"> /person</span>
              </div>
              <div className="text-xs font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>${pkg.combined_price_per_day.toFixed(2)} / day all-in!</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Includes cruise fare + outbound & return flights</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 mt-4">
            <a
              href={pkg.booking_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-xs font-bold py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white flex items-center justify-center gap-1.5 shadow-sm transition-all"
            >
              <span>View Cruise Details</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>

            <a
              href={flights.outbound.deep_link || `https://www.kiwi.com/deep?affilid=pakiki_travel`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-xs font-bold py-2 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 flex items-center justify-center gap-1.5 transition-all"
            >
              <span>View Flights on Kiwi</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>

            <p className="text-[10px] text-slate-400 text-center leading-tight pt-1">
              Fares are indicative — verify exact price &amp; availability on the cruise line&apos;s site.
            </p>
          </div>
        </div>
      </div>

      {/* Expandable Itinerary Drawer */}
      {showItinerary && pkg.itinerary_ports && (
        <div className="bg-slate-50/80 border-t border-slate-200 px-4 sm:px-6 py-4">
          {/* Cruise Route Visualiser Map */}
          <CruiseMap
            itineraryPorts={pkg.itinerary_ports}
            embarkPort={pkg.embark_port}
            disembarkPort={pkg.disembark_port}
          />

          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center gap-1.5">
            <Anchor className="w-4 h-4 text-sky-600" />
            <span>Complete Port-by-Port Schedule</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {pkg.itinerary_ports.map((stop, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs shadow-2xs"
              >
                <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {stop.date_time}
                </div>
                <div className="font-bold text-slate-800 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-sky-600 shrink-0" />
                  <span className="truncate">{stop.port}</span>
                </div>
                {stop.is_departing && (
                  <span className="inline-block text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-sm mt-1">
                    Embarkation Port
                  </span>
                )}
                {stop.is_arriving && (
                  <span className="inline-block text-[9px] font-bold text-sky-700 bg-sky-50 px-1.5 py-0.2 rounded-sm mt-1">
                    Final Disembarkation
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
