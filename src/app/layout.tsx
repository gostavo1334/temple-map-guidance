import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Siem Reap Temple Guide | Angkor Map, Directions & Traveler Stories",
  description:
    "Explore Angkor Wat, Bayon, Ta Prohm, Banteay Srei, and Siem Reap temples with an interactive map, tuk-tuk/bike/walking directions, photo galleries, and traveler tips.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <LanguageProvider>
          <Navbar />
          <main>{children}</main>
        </LanguageProvider>
      </body>
    </html>
  );
}
