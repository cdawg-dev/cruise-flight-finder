"use client";

import React, { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getPortCoords, PortCoord } from "@/data/port_coordinates";
import { ItineraryPort } from "@/types";
import { Navigation, Anchor, MapPin } from "lucide-react";

interface LeafletCruiseMapProps {
  itineraryPorts: ItineraryPort[];
  embarkPort: string;
  disembarkPort: string;
}

interface ResolvedStop {
  portName: string;
  dateTime?: string;
  lat: number;
  lng: number;
  isEmbark: boolean;
  isDisembark: boolean;
  order: number;
}

// Auto-bounds fitter component
function MapBoundsFitter({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 6);
      return;
    }
    const bounds = L.latLngBounds(points.map(([lat, lng]) => [lat, lng]));
    map.fitBounds(bounds, {
      padding: [45, 45],
      maxZoom: 8
    });
  }, [map, points]);

  return null;
}

// Create custom glowing markers for Leaflet
function createMarkerIcon(color: string, label: string, isBig: boolean = false) {
  const size = isBig ? 28 : 22;
  const pinHtml = `
    <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center;">
      <div style="position: absolute; width: ${size}px; height: ${size}px; border-radius: 50%; background: ${color}; opacity: 0.28; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
      <div style="position: relative; width: ${size - 8}px; height: ${size - 8}px; border-radius: 50%; background: ${color}; border: 2.5px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.6);"></div>
    </div>
  `;

  return L.divIcon({
    html: pinHtml,
    className: "custom-cruise-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

export default function LeafletCruiseMap({
  itineraryPorts,
  embarkPort,
  disembarkPort
}: LeafletCruiseMapProps) {
  // Resolve port coordinates
  const stops: ResolvedStop[] = useMemo(() => {
    const list: ResolvedStop[] = [];
    const sourcePorts =
      itineraryPorts && itineraryPorts.length > 0
        ? itineraryPorts
        : [
            { port: embarkPort, is_departing: true, date_time: "Departure" },
            { port: disembarkPort, is_arriving: true, date_time: "Arrival" }
          ];

    sourcePorts.forEach((item, index) => {
      const coords = getPortCoords(item.port);
      if (coords) {
        list.push({
          portName: item.port,
          dateTime: item.date_time,
          lat: coords.lat,
          lng: coords.lng,
          isEmbark: Boolean(item.is_departing) || index === 0,
          isDisembark: Boolean(item.is_arriving) || index === sourcePorts.length - 1,
          order: index + 1
        });
      }
    });

    return list;
  }, [itineraryPorts, embarkPort, disembarkPort]);

  const polylineCoords = useMemo<[number, number][]>(() => {
    return stops.map((s) => [s.lat, s.lng]);
  }, [stops]);

  if (stops.length === 0) {
    return null;
  }

  const initialCenter: [number, number] = [stops[0].lat, stops[0].lng];

  return (
    <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-md mb-4 select-none relative group">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-slate-200">
          <Navigation className="w-3.5 h-3.5 text-sky-400 rotate-45" />
          <span>Interactive Nautical Route ({stops.length} Mapped Stops)</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Embark
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Port Call
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Disembark
          </span>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative w-full h-72 sm:h-80 z-0 bg-[#0d1b2a]">
        <MapContainer
          center={initialCenter}
          zoom={5}
          scrollWheelZoom={false}
          className="w-full h-full"
          attributionControl={false}
        >
          {/* Esri World Oceans Base Layer — 100% Free, NO API Key needed, dedicated nautical bathymetry & ocean contours */}
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}"
            maxZoom={13}
          />

          {/* Esri Ocean Reference Layer (Coastlines, Island names, Major Ports) */}
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}"
            maxZoom={13}
            opacity={0.85}
          />

          <MapBoundsFitter points={polylineCoords} />

          {/* Polyline Route Overlay */}
          <Polyline
            positions={polylineCoords}
            pathOptions={{
              color: "#38bdf8",
              weight: 3.5,
              opacity: 0.9,
              dashArray: "8, 6"
            }}
          />

          {/* Markers */}
          {stops.map((stop, idx) => {
            const color = stop.isEmbark ? "#10b981" : stop.isDisembark ? "#f43f5e" : "#0284c7";
            const icon = createMarkerIcon(color, stop.portName, stop.isEmbark || stop.isDisembark);

            return (
              <Marker key={idx} position={[stop.lat, stop.lng]} icon={icon}>
                <Popup className="cruise-stop-popup">
                  <div className="text-xs p-1">
                    <div className="font-bold text-slate-900 flex items-center gap-1 mb-1">
                      <Anchor className="w-3.5 h-3.5 text-sky-600" />
                      <span>{stop.portName}</span>
                    </div>
                    {stop.dateTime && (
                      <div className="text-[11px] text-slate-600 font-medium">
                        Schedule: {stop.dateTime}
                      </div>
                    )}
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                      GPS: {stop.lat.toFixed(3)}°, {stop.lng.toFixed(3)}°
                    </div>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-sky-700">
                      {stop.isEmbark ? "🟢 Embarkation Port" : stop.isDisembark ? "🔴 Disembarkation Port" : `🔵 Port Call #${stop.order}`}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Footer Info Strip */}
      <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3 text-sky-400" />
          <span>Interactive Esri World Oceans map. Pan & zoom freely. Click any marker for stop schedule.</span>
        </span>
        <span className="font-mono text-slate-300">
          {stops[0]?.portName.split(",")[0]} ➔ {stops[stops.length - 1]?.portName.split(",")[0]}
        </span>
      </div>
    </div>
  );
}
