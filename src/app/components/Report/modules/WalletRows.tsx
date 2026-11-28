"use client";
import { ConnectKitButton } from "connectkit";
import { useAccount, useDisconnect } from "wagmi";
import { formatMona, shortAddress } from "../../../lib/utils";
import useLang from "../../Common/hooks/useLang";
import useWallet from "../hooks/useWallet";
import { WalletRowsProps } from "../types/report.types";

export default function WalletRows({ labels, taken }: WalletRowsProps) {
  const { t } = useLang();
  const { address } = useAccount();
  const { disconnect } = useDisconnect();
  const { loss, loading, sign } = useWallet(address);
  return (
    <div className="flex relative w-full flex-col gap-2">
      {!address ? (
        <ConnectKitButton.Custom>
          {({ show }) => (
            <div
              onClick={show}
              className="flex relative w-fit px-1 uppercase cursor-pointer crt-on"
            >
              {`+ ${t("check.connect")}`}
            </div>
          )}
        </ConnectKitButton.Custom>
      ) : (
        <div className="flex relative w-full flex-row flex-wrap gap-3 items-center">
          <div dir="ltr" className="flex relative w-fit">
            {shortAddress(address)}
          </div>
          <div
            onClick={() => disconnect()}
            className="flex relative w-fit px-1 uppercase cursor-pointer underline opacity-80"
          >
            {`- ${t("check.disconnect")}`}
          </div>
          {loading ? (
            <div className="flex relative uppercase opacity-60">
              {t("check.wait")}
            </div>
          ) : (
            !loss && (
              <div
                onClick={sign}
                className="flex relative w-fit px-1 uppercase cursor-pointer crt-on"
              >
                {`+ ${t("check.sign")}`}
              </div>
            )
          )}
        </div>
      )}
      <div className="flex relative w-full flex-col">
        {labels.map((label) => (
          <div
            key={label}
            className="flex relative w-full flex-row gap-3 justify-between items-start py-0.5 border-b border-white/15"
          >
            <div className="flex relative">{t(label)}</div>
            <div dir="ltr" className="flex relative shrink-0">
              {loss && label === taken
                ? formatMona(BigInt(loss.amount), 6)
                : "—"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
