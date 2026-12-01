"use client";

import React, { useState, useMemo } from "react";
import { FilterState } from "@/types";
import { AIRPORTS, CONTINENTS, searchAirports, AirportEntry } from "@/data/airports";
import { Plane, DollarSign, Calendar, SlidersHorizontal, ArrowUpDown, Search, Globe, MapPin, X, Anchor } from "lucide-react";

interface FilterBarProps {
  filters: FilterState;
  onChange: (newFilters: FilterState) => void;
  resultCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onChange, resultCount }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContinent, setSelectedContinent] = useState<string>("All");
  const [selectedCountry, setSelectedCountry] = useState<string>("All");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Current active airport lookup
  const currentAirport = useMemo(() => {
    return AIRPORTS.find((a) => a.code === filters.homeAirport) || {
      code: filters.homeAirport,
      city: filters.homeAirport,
      country: "",
      continent: "",
      name: "Custom Airport"
    };
  }, [filters.homeAirport]);

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchAirports(searchQuery.trim());
  }, [searchQuery]);

  // Countries available for chosen continent
  const availableCountries = useMemo(() => {
    let list = AIRPORTS;
    if (selectedContinent !== "All") {
      list = list.filter((a) => a.continent === selectedContinent);
    }
    const countries = Array.from(new Set(list.map((a) => a.country))).sort();
    return countries;
  }, [selectedContinent]);

  // Airports available for chosen continent and country
  const filteredAirports = useMemo(() => {
    let list = AIRPORTS;
    if (selectedContinent !== "All") {
      list = list.filter((a) => a.continent === selectedContinent);
    }
    if (selectedCountry !== "All") {
      list = list.filter((a) => a.country === selectedCountry);
    }
    return list;
  }, [selectedContinent, selectedCountry]);

  const handleSelectAirport = (airport: AirportEntry | { code: string }) => {
    onChange({ ...filters, homeAirport: airport.code.toUpperCase() });
    setSearchQuery("");
    setIsSearchFocused(false);
  };

  const handleContinentChange = (continent: string) => {
    setSelectedContinent(continent);
    setSelectedCountry("All");
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 mb-6">
      {/* Airport Departure Selection Section */}
      <div className="mb-4">
        {/* Header & Current Selection Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Plane className="w-4 h-4 text-sky-600" />
            <span>Home Departure Airport:</span>
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200 flex items-center gap-1.5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>
                {currentAirport.code} — {currentAirport.city} {currentAirport.country ? `(${currentAirport.country})` : ""}
              </span>
            </span>
          </div>
        </div>

        {/* Airport Search Bar with Autocomplete Dropdown */}
        <div className="relative mb-3">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search airport code, city, or country (e.g. SYD, London, Tokyo, JFK)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium text-slate-800 placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Autocomplete dropdown */}
          {isSearchFocused && searchResults.length > 0 && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setIsSearchFocused(false)}
              />
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {searchResults.map((airport) => (
                  <button
                    key={airport.code}
                    type="button"
                    onClick={() => handleSelectAirport(airport)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-sky-50 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800 group-hover:text-sky-700 flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 bg-slate-100 group-hover:bg-sky-100 text-slate-700 group-hover:text-sky-800 rounded text-[11px] font-mono">
                          {airport.code}
                        </span>
                        <span>{airport.city}, {airport.country}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{airport.name} • {airport.continent}</div>
                    </div>
                    <span className="text-[11px] font-semibold text-sky-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      Select ➔
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Hierarchical Drill-down: Continent Selector Tabs */}
        <div className="space-y-2.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/60">
          <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <span>Browse by Region:</span>
          </div>

          {/* Continent Pills */}
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {CONTINENTS.map((continent) => {
              const isSelected = selectedContinent === continent;
              return (
                <button
                  key={continent}
                  type="button"
                  onClick={() => handleContinentChange(continent)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all ${
                    isSelected
                      ? "bg-sky-600 text-white shadow-2xs shadow-sky-600/30"
                      : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-100"
                  }`}
                >
                  {continent}
                </button>
              );
            })}
          </div>

          {/* Country & City/Airport Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {/* Country Selector */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <label className="block text-[9px] font-bold uppercase text-slate-400 tracking-wider">
                  Country ({selectedContinent})
                </label>
                <select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-transparent focus:outline-hidden"
                >
                  <option value="All">All Countries ({availableCountries.length})</option>
                  {availableCountries.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* City / Airport Selector */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
              <Plane className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <label className="block text-[9px] font-bold uppercase text-slate-400 tracking-wider">
                  Airport / City ({filteredAirports.length} available)
                </label>
                <select
                  value={filters.homeAirport}
                  onChange={(e) => onChange({ ...filters, homeAirport: e.target.value })}
                  className="w-full text-xs font-semibold text-slate-700 bg-transparent focus:outline-hidden"
                >
                  {!filteredAirports.some((a) => a.code === filters.homeAirport) && (
                    <option value={filters.homeAirport}>
                      {filters.homeAirport} — Custom Selection
                    </option>
                  )}
                  {filteredAirports.map((airport) => (
                    <option key={airport.code} value={airport.code}>
                      {airport.code} — {airport.city} ({airport.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Second row: Filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100">
        {/* Filter 0: Embarkation / Departure Port (NEW) */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1">
            <Anchor className="w-3.5 h-3.5 text-sky-600" />
            <span>Nearest Cruise Port</span>
          </label>
          <select
            value={filters.departurePort || "all"}
            onChange={(e) =>
              onChange({
                ...filters,
                departurePort: e.target.value === "all" ? null : e.target.value
              })
            }
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-sky-500"
          >
            <option value="all">Any Departure Port (Global)</option>
            <optgroup label="Oceania & Nearby (Short Flight)">
              <option value="Sydney">Sydney, Australia (SYD)</option>
              <option value="Brisbane">Brisbane, Australia (BNE)</option>
              <option value="Auckland">Auckland, New Zealand (AKL)</option>
              <option value="Melbourne">Melbourne, Australia (MEL)</option>
            </optgroup>
            <optgroup label="North America & Caribbean">
              <option value="Miami">Miami, Florida (MIA)</option>
              <option value="Fort Lauderdale">Fort Lauderdale, FL (FLL)</option>
              <option value="San Diego">San Diego, California (SAN)</option>
              <option value="New York">New York, NY (JFK)</option>
            </optgroup>
            <optgroup label="Europe & Mediterranean">
              <option value="Barcelona">Barcelona, Spain (BCN)</option>
              <option value="Marseille">Marseille, France (MRS)</option>
              <option value="Southampton">Southampton, UK (LHR)</option>
              <option value="Rome">Rome / Civitavecchia (FCO)</option>
            </optgroup>
          </select>
        </div>

        {/* Filter 1: Max Cruise $/Day */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            <span>Max Cruise Rate / Day</span>
          </label>
          <select
            value={filters.maxPricePerDay ?? "all"}
            onChange={(e) =>
              onChange({
                ...filters,
                maxPricePerDay: e.target.value === "all" ? null : Number(e.target.value)
              })
            }
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-sky-500"
          >
            <option value="all">Any Price</option>
            <option value="80">Under $80 / day (Super Budget)</option>
            <option value="100">Under $100 / day (Popular)</option>
            <option value="120">Under $120 / day</option>
            <option value="150">Under $150 / day</option>
          </select>
        </div>

        {/* Filter 2: Duration */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            <span>Cruise Duration</span>
          </label>
          <select
            value={
              filters.minNights === 15
                ? "15+"
                : filters.minNights === 8
                ? "8-14"
                : filters.maxNights === 7
                ? "1-7"
                : "all"
            }
            onChange={(e) => {
              const val = e.target.value;
              if (val === "1-7") onChange({ ...filters, minNights: 1, maxNights: 7 });
              else if (val === "8-14") onChange({ ...filters, minNights: 8, maxNights: 14 });
              else if (val === "15+") onChange({ ...filters, minNights: 15, maxNights: null });
              else onChange({ ...filters, minNights: null, maxNights: null });
            }}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-sky-500"
          >
            <option value="all">Any Length</option>
            <option value="1-7">Short (1 - 7 nights)</option>
            <option value="8-14">Medium (8 - 14 nights)</option>
            <option value="15+">Long / Transatlantic (15+ nights)</option>
          </select>
        </div>

        {/* Filter 3: Route Type */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600" />
            <span>Route Type</span>
          </label>
          <select
            value={filters.repositioningOnly ? "reposition" : "all"}
            onChange={(e) =>
              onChange({
                ...filters,
                repositioningOnly: e.target.value === "reposition"
              })
            }
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-sky-500"
          >
            <option value="all">All Cruises (One-Way & Round-Trip)</option>
            <option value="reposition">Repositioning Only (Different Ports)</option>
          </select>
        </div>

        {/* Filter 4: Sorting */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
            <span>Sort Results By</span>
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onChange({
                ...filters,
                sortBy: e.target.value as FilterState["sortBy"]
              })
            }
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-sky-500"
          >
            <option value="combined_per_day">Lowest Total Cost / Day (Cruise + Flights)</option>
            <option value="total_cost">Lowest Total Trip Price ($)</option>
            <option value="cruise_per_day">Lowest Cruise Price / Day</option>
            <option value="date">Earliest Departure Date</option>
          </select>
        </div>
      </div>

      {/* Active Count Bar */}
      <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{resultCount}</strong> matched packages with flights from{" "}
          <strong className="text-sky-700">{filters.homeAirport}</strong> ({currentAirport.city})
        </span>
        <button
          onClick={() =>
            onChange({
              homeAirport: "SYD",
              maxPricePerDay: null,
              minNights: null,
              maxNights: null,
              repositioningOnly: false,
              sortBy: "combined_per_day"
            })
          }
          className="text-slate-400 hover:text-slate-600 text-[11px] underline cursor-pointer"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
};
