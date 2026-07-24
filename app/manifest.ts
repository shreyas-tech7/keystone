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
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
