import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

const TONES = {
  plain: "bg-white text-body",
  soft: "bg-surface text-body",
  warn: "bg-warn-soft text-warn",
  success: "bg-success-soft text-success-ink",
  live: "bg-live-soft text-live",
  night: "bg-night text-night-text",
};

export function Chip({
  tone = "soft",
  icon,
  iconSize = 11,
  large,
  children,
}: {
  tone?: keyof typeof TONES;
  icon?: IconName;
  iconSize?: number;
  /** 28px chip used on the upcoming rows */
  large?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 font-medium whitespace-nowrap",
        large ? "t12 py-1.5" : "t11 py-1",
        TONES[tone],
      )}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
    </span>
  );
}

export function CountBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="t11 rounded-full bg-surface px-[7px] py-0.5 font-semibold text-ink">{children}</span>
  );
}

const AVATAR = {
  24: "size-6 t13",
  40: "size-10 t15",
  52: "size-[52px] text-[20px]/[26px]",
};

/** Photo when there is one, otherwise the first initial. */
export function Avatar({
  name,
  src,
  size = 24,
  dark,
}: {
  name: string;
  src?: string;
  size?: keyof typeof AVATAR;
  dark?: boolean;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- tiny local PNGs, already sized
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className={cx("shrink-0 rounded-full", AVATAR[size])}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cx(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        dark ? "bg-night text-white" : "bg-surface text-body",
        AVATAR[size],
      )}
    >
      {name[0]}
    </span>
  );
}
