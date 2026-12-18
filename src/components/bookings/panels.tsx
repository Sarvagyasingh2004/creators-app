"use client";

import { PAST_CALLS } from "@/lib/data";
import { formatDate, formatPrice, formatRange } from "@/lib/time";
import type { CallRequest, UpcomingCall } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Avatar, Chip } from "@/components/ui/chip";
import { CloseButton, Dialog } from "@/components/ui/dialog";
import { Icon, type IconName } from "@/components/ui/icon";
import { KIND } from "./kind";

/** Frame C23: everything about one fan request. */
export function RequestPanel({
  request,
  onClose,
  onAccept,
  onDecline,
}: {
  request: CallRequest;
  onClose: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const first = request.name.split(" ")[0];
  const others = request.otherRequests;

  return (
    <SidePanel
      label={`Request from ${request.name}`}
      onClose={onClose}
      name={request.name}
      subtitle={`${request.handle} · Fan since ${request.fanSince}`}
      chips={
        <>
          <Chip>{request.history}</Chip>
          <Chip tone="warn" icon="Clock">
            Respond in {request.respondIn}
          </Chip>
        </>
      }
      footer={
        <>
          <Button variant="danger-outline" onClick={onDecline}>
            Decline
          </Button>
          <Button onClick={onAccept}>Accept</Button>
        </>
      }
    >
      <CallDetails
        call={request}
        whenNote={
          others > 0 &&
          `${others} other request${others > 1 ? "s" : ""} for this time — the first one you accept gets the slot`
        }
        paymentNote={`Held safely until you accept. Refunded to ${first} automatically if you decline.`}
      />
      <div className="flex flex-col gap-1.5 rounded-xl bg-surface px-4 py-3.5">
        <h3 className="t12 font-semibold text-muted">Message from {first}</h3>
        <p className="text-[14px]/[21px]">“{request.message}”</p>
      </div>
    </SidePanel>
  );
}

/** "Details" on an upcoming call, built from the same parts. */
export function CallPanel({
  call,
  onClose,
  onCancel,
}: {
  call: UpcomingCall;
  onClose: () => void;
  onCancel: () => void;
}) {
  const first = call.name.split(" ")[0];
  return (
    <SidePanel
      label={`Call with ${call.name}`}
      onClose={onClose}
      name={call.name}
      subtitle={call.handle}
      chips={
        <Chip tone="success" icon="Check">
          Confirmed
        </Chip>
      }
      footer={
        <>
          <Button variant="danger-outline" onClick={onCancel}>
            Cancel call
          </Button>
          <Button onClick={onClose}>Done</Button>
        </>
      }
    >
      <CallDetails
        call={call}
        whenNote="You can join 10 minutes before the call."
        paymentNote={`Paid out to your wallet after the call. ${first} is refunded if you cancel.`}
      />
    </SidePanel>
  );
}

/** "Past calls": booking history. */
export function HistoryPanel({ onClose }: { onClose: () => void }) {
  return (
    <Dialog kind="sheet" label="Past calls" onClose={onClose}>
      <div className="flex flex-col gap-5 p-5 sm:p-7">
        <div className="flex items-start justify-between border-b border-line pb-5">
          <div>
            <h2 className="text-[19px]/[25px] font-semibold text-ink">Past calls</h2>
            <p className="t13 mt-1 text-muted">Calls you’ve completed, newest first.</p>
          </div>
          <CloseButton onClick={onClose} className="mt-1 text-[16px]" />
        </div>
        <ul className="divide-y divide-line rounded-[14px] border border-line">
          {PAST_CALLS.map((call) => (
            <li key={call.name + call.date} className="flex items-center gap-2 px-4 py-3.5">
              <Avatar name={call.name} />
              <div className="flex-1">
                <h3 className="t14 font-semibold text-ink">{call.name}</h3>
                <p className="t12 mt-0.5 text-muted">
                  {formatDate(call.date)} · {KIND[call.kind].label} · {call.minutes} min
                </p>
              </div>
              <span className="t14 font-semibold text-ink">{formatPrice(call.price)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}

function SidePanel({
  label,
  name,
  subtitle,
  chips,
  footer,
  onClose,
  children,
}: {
  label: string;
  name: string;
  subtitle: string;
  chips: React.ReactNode;
  footer: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog kind="sheet" label={label} onClose={onClose}>
      <div className="flex min-h-full flex-col gap-5 p-5 sm:p-7">
        <div className="flex gap-3.5 border-b border-line pb-5">
          <Avatar name={name} size={52} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="text-[19px]/[25px] font-semibold text-ink">{name}</h2>
            <p className="t13 text-muted">{subtitle}</p>
            <div className="flex flex-wrap gap-1.5">{chips}</div>
          </div>
          <CloseButton onClick={onClose} className="mt-[3px] h-fit text-[16px]" />
        </div>
        {children}
        <div className="mt-auto flex items-center justify-end gap-2.5 border-t border-line pt-4">
          {footer}
        </div>
      </div>
    </Dialog>
  );
}

function CallDetails({
  call,
  whenNote,
  paymentNote,
}: {
  call: Pick<UpcomingCall, "kind" | "minutes" | "date" | "start" | "price">;
  whenNote: React.ReactNode;
  paymentNote: string;
}) {
  const { label, icon } = KIND[call.kind];
  return (
    <dl className="flex flex-col gap-3.5">
      <Detail icon={icon} term="Call">
        {label} call · {call.minutes} min
      </Detail>
      <Detail icon="Calendar" term="When" note={whenNote}>
        {formatDate(call.date)} · {formatRange({ start: call.start, end: call.start + call.minutes })} IST
      </Detail>
      <Detail icon="Wallet" term="Payment" note={paymentNote}>
        {formatPrice(call.price)} paid
      </Detail>
    </dl>
  );
}

function Detail({
  icon,
  term,
  note,
  children,
}: {
  icon: IconName;
  term: string;
  note?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex flex-col gap-0.5 pl-11">
      <dt className="t12 text-muted">
        <span className="absolute top-0 left-0 grid size-8 place-items-center rounded-lg bg-surface text-body">
          <Icon name={icon} size={15} />
        </span>
        {term}
      </dt>
      <dd className="t14 font-semibold text-ink">{children}</dd>
      {note && <dd className="text-[12px]/[17px] text-subtle">{note}</dd>}
    </div>
  );
}
