import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { CategoryTagBar } from "@/components/CategoryTagBar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Siem Reap Temple Guide | Angkor Map, Directions & Traveler Stories",
  description:
    "Explore Angkor Wat, Bayon, Ta Prohm, Banteay Srei, and Siem Reap things to do with an interactive map, tuk-tuk/bike/walking directions, photo galleries, and traveler tips.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-screen font-sans antialiased">
        <LanguageProvider>
          <Navbar />
          <Suspense fallback={null}>
            <CategoryTagBar />
          </Suspense>
          <main>{children}</main>
        </LanguageProvider>
      </body>
    </html>
  );
}
