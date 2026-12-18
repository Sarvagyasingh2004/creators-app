import type { Metadata } from "next";
import Link from "next/link";
import { SCREENS } from "@/lib/screens";

export const metadata: Metadata = { title: "Figma screens" };

/** Index for reviewers: every Figma frame, opened in exactly that state. */
export default function ScreensPage() {
  return (
    <main className="mx-auto max-w-[920px] px-5 py-12">
      <Link href="/" className="tap t13 font-medium text-muted hover:text-ink">
        ← Back to the app
      </Link>
      <h1 className="mt-4 text-[28px]/[36px] font-semibold text-ink">Every Figma screen</h1>
      <p className="mt-2 max-w-[620px] text-[14px]/[21px] text-muted">
        Each link opens one frame with its sample data, next to the design at 1440px wide. These pages never
        change what you did in the app itself.
      </p>
      {SCREENS.map((group) => (
        <section key={group.title} className="mt-10">
          <h2 className="t14 font-semibold text-ink">{group.title}</h2>
          <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
            {group.items.map((item) => (
              <li key={item.href} className="border-b border-line">
                <a
                  href={item.href}
                  target="_blank"
                  className="t13 flex gap-3 py-2.5 hover:text-ink hover:underline"
                >
                  <span className="w-11 shrink-0 font-semibold text-subtle">{item.frame}</span>
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
