"use client";
import { EXIT_FLOW, EXIT_SLOTS } from "../../../lib/restore";
import useLang from "../../Common/hooks/useLang";
import Prose from "../../Common/modules/Prose";
import Unstake from "../../Claim/modules/Unstake";

export default function FlowEntry() {
  const { t, lang } = useLang();
  const rtl = lang === "ar" || lang === "he";
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="flex relative w-full flex-col gap-3 font-nerd"
    >
      <div className="flex relative font-dos text-3xl sm:text-4xl leading-none uppercase">
        {t("nav.exit")}
      </div>
      <Prose
        prefix="exit"
        flow={EXIT_FLOW}
        slots={{
          [EXIT_SLOTS.unstake]: <Unstake />,
        }}
      />
    </div>
  );
}
