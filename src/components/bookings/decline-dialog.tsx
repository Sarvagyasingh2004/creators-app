"use client";

import { useId, useState } from "react";
import { cx } from "@/lib/cx";
import { formatDate, formatPrice, formatTime } from "@/lib/time";
import type { CallRequest } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CloseButton, Dialog } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { KIND } from "./kind";

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
const LIMIT = 300;

/** Frame C36: why, an optional note, and what happens to the money. */
export function DeclineDialog({
  request,
  onClose,
  onDecline,
}: {
  request: CallRequest;
  onClose: () => void;
  onDecline: () => void;
}) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const id = useId();
  const first = request.name.split(" ")[0];
  const price = formatPrice(request.price);

  return (
    <Dialog label={`Decline ${first}’s request?`} onClose={onClose} className="top-2! w-[560px]">
      <div className="flex flex-col gap-[18px] p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex flex-1 flex-col gap-[3px]">
            <h2 className="text-[19px]/[25px] font-semibold text-ink">Decline {first}’s request?</h2>
            <p className="t13 text-muted">
              {formatDate(request.date)} · {formatTime(request.start)} · {KIND[request.kind].label} ·{" "}
              {request.minutes} min · {price}
            </p>
          </div>
          <CloseButton onClick={onClose} className="text-[14px]" />
        </div>

        <fieldset>
          <legend className="t13 mb-2 font-semibold">Reason</legend>
          <div className="flex flex-wrap gap-2">
            {REASONS.map((option) => (
              <label
                key={option}
                className={cx(
                  "t13 cursor-pointer rounded-full px-3 font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                  option === reason
                    ? "h-[31px] bg-ink py-[7px] text-white"
                    : "h-[33px] border border-line bg-white py-[7px] hover:bg-surface",
                )}
              >
                <input
                  type="radio"
                  name="reason"
                  checked={option === reason}
                  onChange={() => setReason(option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={id} className="t13 font-semibold">
            <span>Message for {first}</span>
            <span className="ml-1.5 font-normal text-subtle">(optional)</span>
          </label>
          <p id={`${id}-hint`} className="text-[12px]/[17px] text-muted">
            {first} will see this. A short note on why helps.
          </p>
          <div className="rounded-[10px] border border-line px-[14.5px] pt-[12.5px] pb-2.5 focus-within:border-ink focus-within:shadow-[inset_0_0_0_0.5px_var(--color-ink)]">
            <textarea
              id={id}
              data-autofocus
              rows={2}
              maxLength={LIMIT}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-describedby={`${id}-hint`}
              placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
              className="block w-full resize-none bg-transparent text-[14px]/[21px] text-ink placeholder:text-[#a09fa8]"
            />
            <p className="t11 mt-2.5 text-right text-subtle">
              {message.length} / {LIMIT}
            </p>
          </div>
        </div>

        <Checkbox checked={sendLink} onChange={setSendLink} className="items-start! gap-2.5">
          <span className="t14 block font-medium text-ink">
            Send my booking link so {first} can pick another time
          </span>
          <span className="t12 mt-0.5 block text-muted">
            They’ll see your open times for the next 30 days.
          </span>
        </Checkbox>

        <p className="flex items-center gap-2 rounded-[10px] bg-surface px-3 py-2.5 text-[12px]/[17px]">
          <Icon name="Wallet" size={14} />
          {first} gets {request.id === "rohan" ? "his" : "her"} {price} back automatically. The slot opens up
          for others.
        </p>

        <div className="flex items-start justify-end gap-2.5">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onDecline}>
            Decline request
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
