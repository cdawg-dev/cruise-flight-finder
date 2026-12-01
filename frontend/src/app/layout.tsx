import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pakiki Cruise & Flight Planner | Cheap Cruises with Affordable Flights",
  description: "Find deeply discounted cruise deals paired with affordable flights to calculate the true total trip cost.",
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
