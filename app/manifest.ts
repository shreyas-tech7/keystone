import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Keystone",
    short_name: "Keystone",
    description: "A calm daily workspace for tasks, notes, habits and focus.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F4F6F2",
    theme_color: "#1F6B5C",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
