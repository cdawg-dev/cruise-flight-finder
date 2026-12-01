export interface AirportEntry {
  code: string;
  city: string;
  country: string;
  continent: string;
  name: string;
}

export const AIRPORTS: AirportEntry[] = [
  // Oceania
  { code: "ZQN", city: "Queenstown", country: "New Zealand", continent: "Oceania", name: "Queenstown Airport" },
  { code: "SYD", city: "Sydney", country: "Australia", continent: "Oceania", name: "Kingsford Smith" },
  { code: "BNE", city: "Brisbane", country: "Australia", continent: "Oceania", name: "Brisbane Airport" },
  { code: "MEL", city: "Melbourne", country: "Australia", continent: "Oceania", name: "Tullamarine" },
  { code: "PER", city: "Perth", country: "Australia", continent: "Oceania", name: "Perth Airport" },
  { code: "AKL", city: "Auckland", country: "New Zealand", continent: "Oceania", name: "Auckland Airport" },
  { code: "WLG", city: "Wellington", country: "New Zealand", continent: "Oceania", name: "Wellington Airport" },
  { code: "CHC", city: "Christchurch", country: "New Zealand", continent: "Oceania", name: "Christchurch Airport" },
  // Asia
  { code: "SIN", city: "Singapore", country: "Singapore", continent: "Asia", name: "Changi" },
  { code: "BKK", city: "Bangkok", country: "Thailand", continent: "Asia", name: "Suvarnabhumi" },
  { code: "KUL", city: "Kuala Lumpur", country: "Malaysia", continent: "Asia", name: "KLIA" },
  { code: "HKG", city: "Hong Kong", country: "Hong Kong", continent: "Asia", name: "Hong Kong Intl" },
  { code: "NRT", city: "Tokyo", country: "Japan", continent: "Asia", name: "Narita" },
  { code: "HND", city: "Tokyo", country: "Japan", continent: "Asia", name: "Haneda" },
  { code: "ICN", city: "Seoul", country: "South Korea", continent: "Asia", name: "Incheon" },
  { code: "PEK", city: "Beijing", country: "China", continent: "Asia", name: "Capital Intl" },
  { code: "PVG", city: "Shanghai", country: "China", continent: "Asia", name: "Pudong" },
  { code: "DEL", city: "Delhi", country: "India", continent: "Asia", name: "Indira Gandhi" },
  { code: "BOM", city: "Mumbai", country: "India", continent: "Asia", name: "Chhatrapati Shivaji" },
  { code: "DXB", city: "Dubai", country: "UAE", continent: "Middle East", name: "Dubai Intl" },
  { code: "AUH", city: "Abu Dhabi", country: "UAE", continent: "Middle East", name: "Zayed Intl" },
  { code: "DOH", city: "Doha", country: "Qatar", continent: "Middle East", name: "Hamad Intl" },
  { code: "KWI", city: "Kuwait City", country: "Kuwait", continent: "Middle East", name: "Kuwait Intl" },
  { code: "BAH", city: "Manama", country: "Bahrain", continent: "Middle East", name: "Bahrain Intl" },
  // Europe
  { code: "LHR", city: "London", country: "United Kingdom", continent: "Europe", name: "Heathrow" },
  { code: "LGW", city: "London", country: "United Kingdom", continent: "Europe", name: "Gatwick" },
  { code: "CDG", city: "Paris", country: "France", continent: "Europe", name: "Charles de Gaulle" },
  { code: "AMS", city: "Amsterdam", country: "Netherlands", continent: "Europe", name: "Schiphol" },
  { code: "FRA", city: "Frankfurt", country: "Germany", continent: "Europe", name: "Frankfurt Airport" },
  { code: "MAD", city: "Madrid", country: "Spain", continent: "Europe", name: "Barajas" },
  { code: "BCN", city: "Barcelona", country: "Spain", continent: "Europe", name: "El Prat" },
  { code: "FCO", city: "Rome", country: "Italy", continent: "Europe", name: "Fiumicino" },
  { code: "MXP", city: "Milan", country: "Italy", continent: "Europe", name: "Malpensa" },
  { code: "ZRH", city: "Zurich", country: "Switzerland", continent: "Europe", name: "Zurich Airport" },
  { code: "VIE", city: "Vienna", country: "Austria", continent: "Europe", name: "Vienna Intl" },
  { code: "CPH", city: "Copenhagen", country: "Denmark", continent: "Europe", name: "Copenhagen Airport" },
  { code: "ARN", city: "Stockholm", country: "Sweden", continent: "Europe", name: "Arlanda" },
  { code: "OSL", city: "Oslo", country: "Norway", continent: "Europe", name: "Gardermoen" },
  { code: "HEL", city: "Helsinki", country: "Finland", continent: "Europe", name: "Helsinki-Vantaa" },
  { code: "DUB", city: "Dublin", country: "Ireland", continent: "Europe", name: "Dublin Airport" },
  { code: "BRU", city: "Brussels", country: "Belgium", continent: "Europe", name: "Brussels Airport" },
  { code: "LIS", city: "Lisbon", country: "Portugal", continent: "Europe", name: "Humberto Delgado" },
  { code: "ATH", city: "Athens", country: "Greece", continent: "Europe", name: "Eleftherios Venizelos" },
  { code: "IST", city: "Istanbul", country: "Turkey", continent: "Europe", name: "Istanbul Airport" },
  // North America
  { code: "JFK", city: "New York", country: "USA", continent: "North America", name: "John F. Kennedy" },
  { code: "EWR", city: "New York", country: "USA", continent: "North America", name: "Newark Liberty" },
  { code: "LAX", city: "Los Angeles", country: "USA", continent: "North America", name: "Los Angeles Intl" },
  { code: "SFO", city: "San Francisco", country: "USA", continent: "North America", name: "San Francisco Intl" },
  { code: "ORD", city: "Chicago", country: "USA", continent: "North America", name: "O'Hare Intl" },
  { code: "MIA", city: "Miami", country: "USA", continent: "North America", name: "Miami Intl" },
  { code: "FLL", city: "Fort Lauderdale", country: "USA", continent: "North America", name: "Fort Lauderdale-Hollywood" },
  { code: "MCO", city: "Orlando", country: "USA", continent: "North America", name: "Orlando Intl" },
  { code: "YVR", city: "Vancouver", country: "Canada", continent: "North America", name: "Vancouver Intl" },
  { code: "YYZ", city: "Toronto", country: "Canada", continent: "North America", name: "Pearson Intl" },
  { code: "SEA", city: "Seattle", country: "USA", continent: "North America", name: "Seattle-Tacoma" },
  { code: "IAH", city: "Houston", country: "USA", continent: "North America", name: "George Bush Intercontinental" },
  { code: "IAD", city: "Washington DC", country: "USA", continent: "North America", name: "Dulles Intl" },
  { code: "DFW", city: "Dallas", country: "USA", continent: "North America", name: "Dallas/Fort Worth" },
  { code: "BOS", city: "Boston", country: "USA", continent: "North America", name: "Logan Intl" },
  { code: "ATL", city: "Atlanta", country: "USA", continent: "North America", name: "Hartsfield-Jackson" },
  { code: "LAS", city: "Las Vegas", country: "USA", continent: "North America", name: "Harry Reid Intl" },
  // South America
  { code: "GRU", city: "São Paulo", country: "Brazil", continent: "South America", name: "Guarulhos" },
  { code: "EZE", city: "Buenos Aires", country: "Argentina", continent: "South America", name: "Ezeiza" },
  { code: "SCL", city: "Santiago", country: "Chile", continent: "South America", name: "Arturo Merino Benítez" },
  { code: "GIG", city: "Rio de Janeiro", country: "Brazil", continent: "South America", name: "Galeão" },
  { code: "BOG", city: "Bogotá", country: "Colombia", continent: "South America", name: "El Dorado" },
  { code: "LIM", city: "Lima", country: "Peru", continent: "South America", name: "Jorge Chávez" },
  // Africa
  { code: "JNB", city: "Johannesburg", country: "South Africa", continent: "Africa", name: "OR Tambo" },
  { code: "CPT", city: "Cape Town", country: "South Africa", continent: "Africa", name: "Cape Town Intl" },
  { code: "NBO", city: "Nairobi", country: "Kenya", continent: "Africa", name: "Jomo Kenyatta" },
  { code: "CAI", city: "Cairo", country: "Egypt", continent: "Africa", name: "Cairo Intl" },
  { code: "CMN", city: "Casablanca", country: "Morocco", continent: "Africa", name: "Mohammed V" },
];

export const CONTINENTS = ["All", "Africa", "Asia", "Europe", "Middle East", "North America", "Oceania", "South America"] as const;

export function searchAirports(query: string): AirportEntry[] {
  const q = query.toLowerCase();
  return AIRPORTS.filter(
    (a) =>
      a.code.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.country.toLowerCase().includes(q)
  ).slice(0, 8);
}
