"use client";
import { REFACTOR_FLOW } from "../../../lib/restore";
import useLang from "../../Common/hooks/useLang";
import Prose from "../../Common/modules/Prose";

export default function AuditEntry() {
  const { t, lang } = useLang();
  const rtl = lang === "ar" || lang === "he";
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="flex relative w-full flex-col gap-3 font-nerd"
    >
      <div className="flex relative font-dos text-3xl sm:text-4xl leading-none uppercase">
        {t("nav.refactor")}
      </div>
      <Prose prefix="ref" flow={REFACTOR_FLOW} />
    </div>
  );
}
