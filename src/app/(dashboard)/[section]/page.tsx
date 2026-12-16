import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SkeletonPage } from "@/components/shell/skeleton-page";

/** Sidebar pages that have no frame in the Figma file. */
const SECTIONS: Record<string, string> = {
  messages: "Messages",
  analytics: "Analytics",
  brands: "Brands & Work",
  automation: "DM Automation",
  posts: "Scheduling Posts",
  wallet: "Wallet & Earnings",
  learn: "Learn & Earn",
};

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SECTIONS).map((section) => ({ section }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: SECTIONS[(await params).section] };
}

export default async function SectionPage({ params }: Props) {
  const title = SECTIONS[(await params).section];
  if (!title) notFound();
  return <SkeletonPage title={title}>This page isn’t part of the login and booking flows.</SkeletonPage>;
}
