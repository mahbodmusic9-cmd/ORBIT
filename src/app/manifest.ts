import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ORBIT — Your Digital Command Center",
    short_name: "ORBIT",
    description:
      "Personal digital universe: life management, Iranian market, crypto, virtual pets, device connect, real hardware radar, encrypted vault, weather, timeline and AI memory.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#F4F6FB",
    theme_color: "#0A1531",
    lang: "fa",
    dir: "rtl",
    categories: ["productivity", "finance", "utilities"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      { name: "Windows workspace", short_name: "Windows", url: "/desktop" },
      { name: "Android app", short_name: "Android", url: "/android" },
    ],
  };
}
