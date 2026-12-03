import { _siteConfig } from "@/config/site";
import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${_siteConfig.name} POS`,
    short_name: "MK POS",
    description: "In-store checkout for MK Store. Caches the sellable catalogue only.",
    start_url: "/admin/pos",
    scope: "/admin/pos",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f5f7",
    theme_color: "#0071e3",
  };
}
