"use client";
import {
  ETHEREUM_EXPLORER,
  EXPLORER,
  REPORT_TXS,
} from "../../../lib/constants";
import useLang from "../../Common/hooks/useLang";

export default function TxList() {
  const { t } = useLang();
  return (
    <div className="flex relative w-full flex-col gap-2">
      {REPORT_TXS.map((tx) => (
        <div key={tx.hash} className="flex relative w-full flex-col">
          <div className="flex relative w-full flex-row flex-wrap gap-x-2">
            <div dir="ltr" className="flex relative opacity-60">
              {tx.when}
            </div>
            <div className="flex relative uppercase">{t(tx.label)}</div>
          </div>
          <a
            href={`${tx.ethereum ? ETHEREUM_EXPLORER : EXPLORER}/tx/${tx.hash}`}
            target="_blank"
            rel="noreferrer"
            dir="ltr"
            className="flex relative w-fit underline break-all opacity-60"
          >
            {tx.hash}
          </a>
        </div>
      ))}
    </div>
  );
}
