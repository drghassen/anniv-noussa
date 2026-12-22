import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Mon cadeau de Monastir",
    short_name: "Mon cadeau",
    description: "Une lettre d’anniversaire, un album et des souvenirs de Monastir.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b1930",
    theme_color: "#0b1930",
    icons: [
      { src: "/icons/lettre-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/lettre-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
