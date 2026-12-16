import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

const VARIANTS = {
  primary: "bg-ink text-white hover:bg-body",
  outline: "border border-line bg-white text-ink hover:bg-surface",
  danger: "bg-danger text-white hover:bg-live",
  "danger-outline": "border border-danger bg-white text-danger hover:bg-live-soft",
  night: "bg-night text-night-text",
  white: "bg-white text-ink hover:bg-surface",
};

const SIZES = {
  /** 13px label, used inside cards */
  sm: "t13 gap-2 rounded-[10px] px-[14px] py-2",
  /** 14px label, used in headers and dialogs */
  md: "t14 gap-2 rounded-[10px] px-[18px] py-[11px]",
};

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: IconName;
  iconSize?: number;
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconSize = size === "sm" ? 14 : 16,
  className,
  children,
  ...rest
}: Props) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
    </button>
  );
}
