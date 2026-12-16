import type { CallKind } from "@/lib/types";

export const KIND: Record<CallKind, { label: string; icon: "VideoCamera" | "Phone" }> = {
  video: { label: "Video", icon: "VideoCamera" },
  voice: { label: "Voice", icon: "Phone" },
};
