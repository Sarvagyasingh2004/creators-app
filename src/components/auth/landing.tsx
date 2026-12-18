import Link from "next/link";
import { cx } from "@/lib/cx";

/**
 * Lo-fi landing page. The design also uses it as the backdrop of every login
 * screen, 26px higher and without the "Sign In" link.
 */
export function Landing({ backdrop }: { backdrop?: boolean }) {
  return (
    <div
      className={cx("min-h-dvh bg-[#fafafa] font-inter text-[14px]/[17px]", backdrop && "-mt-[26px]")}
      inert={backdrop}
    >
      <header className="flex h-[65px] items-center justify-between gap-3 bg-[#f5f5f5] px-4 sm:gap-4 sm:px-6">
        <div className="h-6 w-[110px] min-w-10 bg-[#bfbfbf]" aria-label="Logo placeholder" role="img" />
        <nav className="hidden gap-8 bg-white text-[#737373] md:flex" aria-label="Main">
          {["Nav 1", "Nav 2", "Nav 3", "Nav 4"].map((item) => (
            <a key={item} href="#top">
              {item}
            </a>
          ))}
        </nav>
        <div className={cx("flex items-center justify-end gap-4 sm:gap-6", !backdrop && "lg:w-[467px]")}>
          {!backdrop && (
            <Link href="/login" className="tap whitespace-nowrap text-[#000100] hover:underline">
              Sign In
            </Link>
          )}
          <Link
            href="/login"
            className="rounded bg-[#1e1e1e] px-4 py-2 whitespace-nowrap text-white hover:bg-black"
          >
            Join as a Creator
          </Link>
        </div>
      </header>

      <main className="flex flex-col items-center gap-5 px-6 pt-16 pb-24 text-center sm:pt-24">
        <p className="text-[12px]/[15px] tracking-[0.1em] text-[#8c8c8c]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="max-w-[760px] text-[32px]/[40px] font-bold text-[#333] sm:text-[48px]/[58px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="max-w-[560px] text-[16px]/[22px] text-[#737373] sm:text-[18px]/[22px]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until
          content is finalized.
        </p>
        <div className="flex items-start gap-3">
          <Link href="/login" className="w-[126px] rounded bg-[#4d4d4d] py-3 text-white hover:bg-[#333]">
            Get Started
          </Link>
          <a
            href="#preview"
            className="w-[126px] rounded border border-[#b3b3b3] py-3 text-[#4d4d4d] hover:bg-white"
          >
            Learn More
          </a>
        </div>
        <div
          id="preview"
          className="grid aspect-[1000/460] w-full max-w-[1000px] place-items-center bg-[#d9d9d9] text-[#8c8c8c]"
        >
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  );
}
