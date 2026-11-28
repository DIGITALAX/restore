"use client";
import {
  REPORT_FLOW,
  REPORT_SLOTS,
  REPORT_WALLET_LABELS,
} from "../../../lib/restore";
import useLang from "../../Common/hooks/useLang";
import Prose from "../../Common/modules/Prose";
import Accounting from "./Accounting";
import AttackFlow from "./AttackFlow";
import TxList from "./TxList";
import WalletRows from "./WalletRows";

export default function ReportEntry() {
  const { t, lang } = useLang();
  const rtl = lang === "ar" || lang === "he";
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="flex relative w-full flex-col gap-3 font-nerd"
    >
      <div className="flex relative font-dos text-3xl sm:text-4xl leading-none uppercase">
        {t("nav.report")}
      </div>
      <Prose
        prefix="rpt"
        flow={REPORT_FLOW}
        slots={{
          [REPORT_SLOTS.flow]: <AttackFlow />,
          [REPORT_SLOTS.accounting]: <Accounting />,
          [REPORT_SLOTS.txs]: <TxList />,
          [REPORT_SLOTS.wallet]: (
            <WalletRows labels={REPORT_WALLET_LABELS} taken="rpt.w01" />
          ),
        }}
      />
    </div>
  );
}
