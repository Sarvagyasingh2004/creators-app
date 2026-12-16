"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { SkeletonPage } from "./skeleton-page";

export function HomePage() {
  const firstName = useStore((s) => s.user!.firstName);
  const screen = useSearchParams().get("screen");

  useEffect(() => {
    if (screen === "C51") useStore.setState({ phase: "soon", notice: "soon" });
    if (screen === "C51b") useStore.setState({ phase: "live", notice: "live" });
  }, [screen]);

  return (
    <SkeletonPage title={`Good afternoon, ${firstName}`}>
      Here’s what’s happening with your page today.
    </SkeletonPage>
  );
}
