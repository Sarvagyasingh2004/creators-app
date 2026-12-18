"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";

/** Link that asks first when the availability page has unsaved changes. */
export function GuardedLink({
  href,
  onClick,
  ...rest
}: React.ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (useStore.getState().dirty) {
          e.preventDefault();
          useStore.setState({ pendingHref: href });
        }
      }}
      {...rest}
    />
  );
}
