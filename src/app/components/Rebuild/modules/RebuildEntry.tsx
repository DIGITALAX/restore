"use client";
import { REWIND_FLOW, REWIND_NAME, REWIND_URL } from "../../../lib/restore";
import useLang from "../../Common/hooks/useLang";
import Prose from "../../Common/modules/Prose";

export default function RebuildEntry() {
  const { t, lang } = useLang();
  const rtl = lang === "ar" || lang === "he";
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="flex relative w-full flex-col gap-3 font-nerd"
    >
      <div className="flex relative font-dos text-3xl sm:text-4xl leading-none uppercase">
        {t("nav.rewind")}
      </div>
      <Prose prefix="rwd" flow={REWIND_FLOW} />
      <a
        href={REWIND_URL}
        target="_blank"
        rel="noreferrer"
        dir="ltr"
        className="flex relative w-fit px-1 mt-3 uppercase crt-on"
      >
        {`> ${REWIND_NAME}`}
      </a>
    </div>
  );
}
