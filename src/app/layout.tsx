import type { Metadata } from "next";
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource/dancing-script/600.css";
import "@/styles/base.css";
import "@/styles/flight.css";
import "@/styles/paper.css";
import "@/styles/album.css";
import "@/styles/celebration.css";

import "@/styles/letters.css";
import "@/styles/compact.css";
import "@/styles/manuscript.css";
import "@/styles/magic.css";
import "@/styles/pockets.css";
export const metadata: Metadata = {
  title: "Une lettre de Monastir",
  description: "Un voyage à travers la Méditerranée.",
  robots: { index: false, follow: false },
};
export const viewport = { themeColor: "#0B1930", viewportFit: "cover" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
