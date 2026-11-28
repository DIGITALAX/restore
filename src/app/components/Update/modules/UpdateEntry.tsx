"use client";
import {
  RESTORE_FLOW,
  RESTORE_WALLET_AFTER,
  RESTORE_WALLET_LABELS,
} from "../../../lib/restore";
import useLang from "../../Common/hooks/useLang";
import Prose from "../../Common/modules/Prose";
import WalletRows from "../../Report/modules/WalletRows";

export default function UpdateEntry() {
  const { t, lang } = useLang();
  const rtl = lang === "ar" || lang === "he";
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="flex relative w-full flex-col gap-3 font-nerd"
    >
      <div className="flex relative font-dos text-3xl sm:text-4xl leading-none uppercase">
        {t("nav.restore")}
      </div>
      <Prose
        prefix="rest"
        flow={RESTORE_FLOW}
        slots={{
          [RESTORE_WALLET_AFTER]: (
            <WalletRows labels={RESTORE_WALLET_LABELS} taken="rest.w02" />
          ),
        }}
      />
    </div>
  );
}
