import { Icon } from "@/components/ui/icon";

const STATS = ["Total live streams", "Total video calls", "Total audio calls", "Total bookings"];

export function StatsRow() {
  return (
    <ul className="grid grid-cols-2 gap-3 border-b border-line-soft pb-6 sm:gap-4 xl:mr-[7px] xl:grid-cols-4 xl:gap-6">
      {STATS.map((label) => (
        <li
          key={label}
          className="flex min-w-0 flex-col justify-between gap-3 rounded-[7px] sm:gap-5 border border-line-soft bg-white px-2.5 pt-2.5 pb-[15px]"
        >
          <div className="flex gap-[5px] rounded bg-[#f5f5f5] p-1.5">
            <span className="grid size-[19px] shrink-0 place-items-center rounded bg-[#e5deeb] text-[#5f2c83]">
              <Icon name="Broadcast" size={15} />
            </span>
            <div className="flex flex-col gap-[3px] pb-2">
              <p className="text-[13px]/[18px] text-[#757575] sm:text-[15px]/[21px]">{label}</p>
              <p className="text-[18px]/[20px] font-semibold text-black">1,000</p>
            </div>
          </div>
          <p className="flex items-center gap-1.5 pl-0.5 text-[13px]/[18px] text-[#999] sm:text-[16px]/[22px]">
            <Icon name="TrendUp" size={17} className="text-[#393]" />
            <span>
              <b className="font-medium text-[#393]">+12</b> from last week
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
