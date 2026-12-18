/** Placeholder dashboard body from frames C51 and C51b. */
export function SkeletonPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-10 sm:py-8">
      <h1 className="text-[24px]/[31px] font-semibold text-ink">{title}</h1>
      <p className="t14 text-muted">{children}</p>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-hidden>
        {[0, 1, 2, 3].map((card) => (
          <div
            key={card}
            className="flex h-[110px] min-w-0 flex-col gap-2.5 rounded-[14px] border border-line p-5"
          >
            <span className="h-2.5 w-[90px] max-w-full rounded-full bg-line-strong" />
            <span className="h-[22px] w-[60px] rounded-md bg-line" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2" aria-hidden>
        {[0, 1].map((card) => (
          <div
            key={card}
            className="flex h-[380px] min-w-0 flex-col gap-3 rounded-[14px] border border-line p-5"
          >
            {[0, 1, 2, 3, 4, 5].map((line) => (
              <span
                key={line}
                className={`h-2.5 rounded-full ${line === 0 ? "bg-line-strong" : "bg-line"} ${
                  line % 2 ? "w-[220px]" : "w-[320px]"
                } max-w-full`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
