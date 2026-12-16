import type { Metadata } from "next";
import "@fontsource-variable/figtree";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/urbanist";
import { WebsiteBuilder } from "@/components/website/website-builder";

export const metadata: Metadata = { title: "Your website" };

export default function WebsitePage() {
  return <WebsiteBuilder />;
}
