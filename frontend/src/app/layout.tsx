import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cruise & Flight Deal Finder | True All-In Trip Cost | Pakiki Travel",
  description:
    "Find discounted repositioning and short-break cruises paired with affordable outbound and return flights to calculate the true all-in trip cost.",
  openGraph: {
    title: "Cruise & Flight Deal Finder | True All-In Trip Cost | Pakiki Travel",
    description:
      "Compare discounted repositioning and short-break cruises paired with outbound and return flights from your home airport.",
    url: "https://travel.pakiki.net/cruise-flight-finder/",
    siteName: "Pakiki Travel",
    type: "website",
    locale: "en_NZ",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cruise & Flight Deal Finder | Pakiki Travel",
    description:
      "Find discounted cruises paired with affordable flights and see the true all-in trip cost per day.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 antialiased font-sans selection:bg-amber-100 selection:text-amber-900">
        {children}
      </body>
    </html>
  );
}
