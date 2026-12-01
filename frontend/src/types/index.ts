export interface ItineraryStop {
  date_time: string;
  port: string;
  is_departing?: boolean;
  is_arriving?: boolean;
}

export type ItineraryPort = ItineraryStop;

export interface FlightLeg {
  origin: string;
  destination: string;
  date: string;
  price_usd: number;
  airline: string;
  deep_link: string;
  source?: string;
}

export interface MatchedPackage {
  cruise_id: number;
  external_id: string;
  cruise_line: string;
  ship_name: string;
  title: string;
  duration_nights: number;
  cruise_price_total: number;
  cruise_price_per_day: number;
  embark_port: string;
  embark_airport: string;
  disembark_port: string;
  disembark_airport: string;
  departure_date: string;
  arrival_date: string;
  is_repositioning: boolean;
  cruise_theme?: string;
  itinerary_ports?: ItineraryStop[];
  home_airport: string;
  flights: {
    outbound: FlightLeg;
    return: FlightLeg;
    total_flight_cost: number;
  };
  total_trip_cost: number;
  combined_price_per_day: number;
  booking_url: string;
  affiliate_url: string;
}

export interface PortItem {
  port_name: string;
  city: string;
  country: string;
  primary_airport: string;
  airports: Array<{
    code: string;
    name: string;
    distance_km: number;
    transfer_time_min: number;
    transfer_type: string;
  }>;
}

export interface FilterState {
  homeAirport: string;
  departurePort?: string | null;
  maxPricePerDay: number | null;
  minNights: number | null;
  maxNights: number | null;
  repositioningOnly: boolean;
  sortBy: "combined_per_day" | "total_cost" | "cruise_per_day" | "date";
}
