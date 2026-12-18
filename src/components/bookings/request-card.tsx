import { cx } from "@/lib/cx";
import { formatDate, formatPrice, formatRange } from "@/lib/time";
import type { CallRequest } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Avatar, Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { KIND } from "./kind";

export function RequestCard({
  request,
  showPhoto,
  showQuote,
  softConflict,
  selected,
  onView,
  onAccept,
  onDecline,
}: {
  request: CallRequest;
  showPhoto: boolean;
  showQuote: boolean;
  /** Grey fill behind "1 other request…" (C1 only). */
  softConflict: boolean;
  selected: boolean;
  onView: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const { label, icon } = KIND[request.kind];
  const others = request.otherRequests;

  return (
    <article
      aria-label={`Call request from ${request.name}`}
      className={cx(
        "flex flex-col gap-3.5 rounded-[14px] border p-5",
        selected ? "border-2 border-ink" : "border-line",
      )}
    >
      <div className="flex flex-wrap justify-between gap-x-3.5 gap-y-2">
        <div className="flex min-w-0 gap-2">
          <Avatar name={request.name} src={showPhoto ? request.avatar : undefined} />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-x-2">
              <h3 className="t15 font-semibold text-ink">{request.name}</h3>
              <Chip tone="plain" icon={icon} iconSize={12}>
                {label} · {request.minutes} min
              </Chip>
            </div>
            <p className="t13 text-muted">
              {request.handle} · {request.history}
            </p>
          </div>
        </div>
        <div className="ml-8 flex items-center gap-2 sm:ml-0 sm:flex-col sm:items-end sm:gap-1.5">
          <p className="t15 font-semibold text-ink">{formatPrice(request.price)}</p>
          <Chip tone="warn" icon="Clock">
            Respond in {request.respondIn}
          </Chip>
        </div>
      </div>

      <div className="flex flex-col items-start gap-2">
        <p className="t13 flex items-center gap-1.5 font-medium">
          <Icon name="Calendar" size={14} />
          {formatDate(request.date)} ·{" "}
          {formatRange({ start: request.start, end: request.start + request.minutes })}
        </p>
        {others > 0 && (
          <p
            className={cx(
              "t11 flex items-center gap-1.5 rounded-md px-2 py-1 font-medium",
              softConflict && "bg-surface",
            )}
          >
            <Icon name="Clock" size={11} />
            {others} other request{others > 1 && "s"} for this time · the first one you accept gets the slot
          </p>
        )}
        {showQuote && <p className="text-[13px]/[19px] text-muted">&quot;{request.quote}&quot;</p>}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onView}
          className="tap t13 mr-auto flex items-center whitespace-nowrap gap-1 font-medium hover:text-ink hover:underline"
        >
          View details
          <Icon name="CaretRight" size={12} />
        </button>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={onDecline}>
            Decline
          </Button>
          <Button size="sm" icon={showQuote ? "Check" : undefined} onClick={onAccept}>
            Accept
          </Button>
        </div>
      </div>
    </article>
  );
}
