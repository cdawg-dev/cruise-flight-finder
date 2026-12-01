import { MatchedPackage } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const SAMPLE_PACKAGES: MatchedPackage[] = [
  {
    cruise_id: 1,
    external_id: "5315321",
    cruise_line: "Norwegian Cruise Line",
    ship_name: "Norwegian Star",
    title: "16 nights, one-way from Miami to San Diego",
    duration_nights: 16,
    cruise_price_total: 1589.0,
    cruise_price_per_day: 99.31,
    embark_port: "Miami, Florida",
    embark_airport: "MIA",
    disembark_port: "San Diego, California",
    disembark_airport: "SAN",
    departure_date: "2026-12-04",
    arrival_date: "2026-12-20",
    is_repositioning: true,
    cruise_theme: "Panama Canal, Reposition Winter",
    itinerary_ports: [
      { date_time: "04 Dec 16:00", port: "Miami, Florida", is_departing: true },
      { date_time: "07 Dec 08:00 - 17:00", port: "Cartagena, Colombia" },
      { date_time: "08 Dec 06:00 - 18:00", port: "Panama Canal Transit" },
      { date_time: "10 Dec 08:00 - 18:00", port: "Puntarenas, Costa Rica" },
      { date_time: "12 Dec 09:00 - 17:00", port: "Puerto Quetzal, Guatemala" },
      { date_time: "15 Dec 07:00 - 15:00", port: "Puerto Vallarta, Mexico" },
      { date_time: "18 Dec 07:30 - 14:30", port: "Cabo San Lucas, Mexico" },
      { date_time: "20 Dec 07:00", port: "San Diego, California", is_arriving: true }
    ],
    home_airport: "JFK",
    flights: {
      outbound: {
        origin: "JFK",
        destination: "MIA",
        date: "2026-12-03",
        price_usd: 95.0,
        airline: "American / JetBlue",
        deep_link: "https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=JFK&destination=MIA&departure=2026-12-03"
      },
      return: {
        origin: "SAN",
        destination: "JFK",
        date: "2026-12-21",
        price_usd: 150.0,
        airline: "Delta / United",
        deep_link: "https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=SAN&destination=JFK&departure=2026-12-21"
      },
      total_flight_cost: 245.0
    },
    total_trip_cost: 1834.0,
    combined_price_per_day: 114.63,
    booking_url: "https://www.cruisedirect.com/search?ship=Norwegian%20Star&departure=2026-12-04",
    affiliate_url: "https://www.cruisedirect.com/search?ship=Norwegian%20Star&departure=2026-12-04"
  },
  {
    cruise_id: 2,
    external_id: "5308666",
    cruise_line: "Cunard Line",
    ship_name: "Queen Elizabeth",
    title: "12 nights, one-way from Miami to Southampton",
    duration_nights: 12,
    cruise_price_total: 929.0,
    cruise_price_per_day: 77.42,
    embark_port: "Miami, Florida",
    embark_airport: "MIA",
    disembark_port: "Southampton, England",
    disembark_airport: "LHR",
    departure_date: "2027-01-07",
    arrival_date: "2027-01-19",
    is_repositioning: true,
    cruise_theme: "Transatlantic Voyage",
    itinerary_ports: [
      { date_time: "07 Jan 17:00", port: "Miami, Florida", is_departing: true },
      { date_time: "10 Jan 08:00 - 18:00", port: "Bermuda (Kings Wharf)" },
      { date_time: "15 Jan 09:00 - 17:00", port: "Ponta Delgada, Azores" },
      { date_time: "19 Jan 06:30", port: "Southampton, England", is_arriving: true }
    ],
    home_airport: "JFK",
    flights: {
      outbound: {
        origin: "JFK",
        destination: "MIA",
        date: "2027-01-06",
        price_usd: 95.0,
        airline: "American Airlines",
        deep_link: "https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=JFK&destination=MIA&departure=2027-01-06"
      },
      return: {
        origin: "LHR",
        destination: "JFK",
        date: "2027-01-20",
        price_usd: 310.0,
        airline: "Norse Atlantic / Virgin",
        deep_link: "https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=LHR&destination=JFK&departure=2027-01-20"
      },
      total_flight_cost: 405.0
    },
    total_trip_cost: 1334.0,
    combined_price_per_day: 111.17,
    booking_url: "https://www.cruisedirect.com/search?ship=Queen%20Elizabeth&departure=2027-01-07",
    affiliate_url: "https://www.cruisedirect.com/search?ship=Queen%20Elizabeth&departure=2027-01-07"
  },
  {
    cruise_id: 3,
    external_id: "5306399",
    cruise_line: "Costa Cruises",
    ship_name: "Costa Fascinosa",
    title: "23 nights, one-way from Marseille to La Romana",
    duration_nights: 23,
    cruise_price_total: 2321.0,
    cruise_price_per_day: 100.91,
    embark_port: "Marseille, France",
    embark_airport: "MRS",
    disembark_port: "La Romana, Dominican Republic",
    disembark_airport: "LRM",
    departure_date: "2026-12-04",
    arrival_date: "2026-12-27",
    is_repositioning: true,
    cruise_theme: "Christmas, Transatlantic Repositioning",
    itinerary_ports: [
      { date_time: "04 Dec 18:00", port: "Marseille, France", is_departing: true },
      { date_time: "05 Dec 08:00 - 18:00", port: "Barcelona, Spain" },
      { date_time: "07 Dec 08:00 - 17:00", port: "Cadiz, Spain" },
      { date_time: "09 Dec 08:00 - 18:00", port: "Funchal, Madeira" },
      { date_time: "10 Dec 09:00 - 19:00", port: "Tenerife, Canary Islands" },
      { date_time: "17 Dec 08:00 - 18:00", port: "Bridgetown, Barbados" },
      { date_time: "20 Dec 08:00 - 18:00", port: "Pointe-a-Pitre, Guadeloupe" },
      { date_time: "23 Dec 08:00 - 18:00", port: "Philipsburg, St Maarten" },
      { date_time: "27 Dec 08:00", port: "La Romana, Dominican Republic", is_arriving: true }
    ],
    home_airport: "JFK",
    flights: {
      outbound: {
        origin: "JFK",
        destination: "MRS",
        date: "2026-12-03",
        price_usd: 340.0,
        airline: "Air France / Delta",
        deep_link: "https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=JFK&destination=MRS&departure=2026-12-03"
      },
      return: {
        origin: "LRM",
        destination: "JFK",
        date: "2026-12-28",
        price_usd: 290.0,
        airline: "JetBlue / Delta",
        deep_link: "https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=LRM&destination=JFK&departure=2026-12-28"
      },
      total_flight_cost: 630.0
    },
    total_trip_cost: 2951.0,
    combined_price_per_day: 128.30,
    booking_url: "https://www.cruisedirect.com/search?ship=Costa%20Fascinosa&departure=2026-12-04",
    affiliate_url: "https://www.cruisedirect.com/search?ship=Costa%20Fascinosa&departure=2026-12-04"
  },
  {
    cruise_id: 4,
    external_id: "5316158",
    cruise_line: "Cunard Line",
    ship_name: "Queen Mary 2",
    title: "8 nights, one-way from New York to Southampton",
    duration_nights: 8,
    cruise_price_total: 889.0,
    cruise_price_per_day: 111.12,
    embark_port: "New York, NY",
    embark_airport: "JFK",
    disembark_port: "Southampton, England",
    disembark_airport: "LHR",
    departure_date: "2027-01-02",
    arrival_date: "2027-01-10",
    is_repositioning: true,
    cruise_theme: "Iconic Transatlantic Crossing",
    itinerary_ports: [
      { date_time: "02 Jan 17:00", port: "New York (Brooklyn), NY", is_departing: true },
      { date_time: "03 Jan - 09 Jan", port: "7 Days at Sea Crossing the Atlantic" },
      { date_time: "10 Jan 06:30", port: "Southampton, England", is_arriving: true }
    ],
    home_airport: "JFK",
    flights: {
      outbound: {
        origin: "JFK",
        destination: "JFK",
        date: "2027-01-02",
        price_usd: 0.0,
        airline: "None (Local New York Embarkation)",
        deep_link: ""
      },
      return: {
        origin: "LHR",
        destination: "JFK",
        date: "2027-01-11",
        price_usd: 310.0,
        airline: "Norse Atlantic / British Airways",
        deep_link: "https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=LHR&destination=JFK&departure=2027-01-11"
      },
      total_flight_cost: 310.0
    },
    total_trip_cost: 1199.0,
    combined_price_per_day: 149.88,
    booking_url: "https://www.cruisedirect.com/search?ship=Queen%20Mary%202&departure=2027-01-02",
    affiliate_url: "https://www.cruisedirect.com/search?ship=Queen%20Mary%202&departure=2027-01-02"
  }
];

export async function fetchMatchedPackages(
  homeAirport: string = "JFK",
  maxCombinedPerDay?: number | null,
  minNights?: number | null,
  maxNights?: number | null
): Promise<MatchedPackage[]> {
  try {
    const params = new URLSearchParams();
    params.set("home_airport", homeAirport);
    if (maxCombinedPerDay) params.set("max_combined_per_day", maxCombinedPerDay.toString());
    if (minNights) params.set("min_nights", minNights.toString());
    if (maxNights) params.set("max_nights", maxNights.toString());

    const res = await fetch(`${API_BASE_URL}/api/packages?${params.toString()}`, {
      next: { revalidate: 60 }
    });

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    const json = await res.json();
    if (json.data && json.data.length > 0) {
      return json.data;
    }
  } catch (err) {
    console.warn("Backend API not reachable, using fallback dataset:", err);
  }

  // Fallback: recalculate sample data for the chosen airport
  return SAMPLE_PACKAGES.map((pkg) => {
    // If user changes home airport to SYD or LHR, adjust estimates accordingly
    const isOriginLocal = homeAirport.toUpperCase() === pkg.embark_airport.toUpperCase();
    const isDestLocal = homeAirport.toUpperCase() === pkg.disembark_airport.toUpperCase();

    let outboundCost = isOriginLocal ? 0 : 350;
    let returnCost = isDestLocal ? 0 : 350;

    const h = homeAirport.toUpperCase();
    const emb = pkg.embark_airport.toUpperCase();
    const disb = pkg.disembark_airport.toUpperCase();

    // Specific route adjustments
    if (h === "JFK" && emb === "MIA") outboundCost = 95;
    if (h === "JFK" && disb === "SAN") returnCost = 150;
    if (h === "LHR" && emb === "MIA") outboundCost = 320;
    if (h === "LHR" && disb === "SAN") returnCost = 410;
    if (h === "SYD" && emb === "MIA") outboundCost = 550;
    if (h === "SYD" && disb === "SAN") returnCost = 550;

    // Queenstown / NZ specific heuristics
    if (h === "ZQN") {
      outboundCost = (emb === "SYD" || emb === "BNE" || emb === "MEL") ? 185 : (emb === "AKL") ? 85 : 680;
      returnCost = (disb === "SYD" || disb === "BNE" || disb === "MEL") ? 185 : (disb === "AKL") ? 85 : 720;
    }

    const flightTotal = outboundCost + returnCost;
    const totalCost = pkg.cruise_price_total + flightTotal;
    const combinedPerDay = roundToTwo(totalCost / pkg.duration_nights);

    return {
      ...pkg,
      home_airport: homeAirport,
      flights: {
        outbound: {
          ...pkg.flights.outbound,
          origin: homeAirport,
          price_usd: outboundCost,
          deep_link: `https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=${homeAirport}&destination=${pkg.embark_airport}&departure=${pkg.flights.outbound.date}`
        },
        return: {
          ...pkg.flights.return,
          destination: homeAirport,
          price_usd: returnCost,
          deep_link: `https://www.kiwi.com/deep?affilid=pakiki_travel&currency=USD&lang=en&origin=${pkg.disembark_airport}&destination=${homeAirport}&departure=${pkg.flights.return.date}`
        },
        total_flight_cost: flightTotal
      },
      total_trip_cost: totalCost,
      combined_price_per_day: combinedPerDay
    };
  });
}

function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}
