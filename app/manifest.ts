
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
       name: "VibeLink TZ",
    short_name: "VibeLink TZ",

    description: "VibeLink Social, Video & Chat App",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1120",
    theme_color: "#10b981",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
