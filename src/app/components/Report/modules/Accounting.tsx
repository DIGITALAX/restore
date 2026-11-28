"use client";
import { LOSS_VALUES } from "../../../lib/constants";
import useLang from "../../Common/hooks/useLang";

export default function Accounting() {
  const { t } = useLang();
  return (
    <div className="flex relative w-full flex-col gap-2">
      {LOSS_VALUES.map((row) => (
        <div key={row.label} className="flex relative w-full flex-col">
          <div className="flex relative uppercase opacity-60">
            {t(row.label)}
          </div>
          <div dir="ltr" className="flex relative w-fit">
            {row.value}
          </div>
        </div>
      ))}
    </div>
  );
}
