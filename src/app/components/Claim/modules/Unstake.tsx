"use client";
import { ConnectKitButton } from "connectkit";
import { ETHEREUM_EXPLORER } from "../../../lib/constants";
import { formatMona, shortAddress } from "../../../lib/utils";
import useLang from "../../Common/hooks/useLang";
import useUnstake from "../hooks/useUnstake";

const ZERO = BigInt(0);

export default function Unstake() {
  const { t } = useLang();
  const state = useUnstake();
  return (
    <div className="flex relative w-full flex-col gap-2">
      <div className="flex relative">{t("lp.lead")}</div>
      {!state.account ? (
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
        <div className="flex relative w-full flex-col gap-2">
          <div dir="ltr" className="flex relative w-fit">
            {shortAddress(state.account)}
          </div>
          {state.loading ? (
            <div className="flex relative uppercase opacity-60">
              {t("check.wait")}
            </div>
          ) : state.staked === ZERO ? (
            <div className="flex relative uppercase">
              {state.done ? t("lp.done") : t("lp.none")}
            </div>
          ) : (
            <div className="flex relative w-full flex-col gap-2">
              <div className="flex relative w-full flex-row flex-wrap gap-x-3">
                <div className="flex relative uppercase opacity-60">
                  {t("lp.staked")}
                </div>
                <div dir="ltr" className="flex relative">
                  {`${formatMona(state.staked, 6)} LP`}
                </div>
              </div>
              {state.wrongChain ? (
                <div
                  onClick={state.switchToEthereum}
                  className="flex relative w-fit px-1 uppercase cursor-pointer crt-on"
                >
                  {`+ ${t("lp.switch")}`}
                </div>
              ) : state.pending ? (
                <div className="flex relative uppercase opacity-60">
                  {t("lp.wait")}
                </div>
              ) : (
                <div className="flex relative w-full flex-row flex-wrap gap-x-4 gap-y-1">
                  <div
                    onClick={state.withdraw}
                    className="flex relative w-fit px-1 uppercase cursor-pointer crt-on"
                  >
                    {`+ ${t("lp.withdraw")}`}
                  </div>
                  <div
                    onClick={state.emergency}
                    className="flex relative w-fit px-1 uppercase cursor-pointer underline opacity-60"
                  >
                    {t("lp.emergency")}
                  </div>
                </div>
              )}
            </div>
          )}
          {state.hash && (
            <a
              href={`${ETHEREUM_EXPLORER}/tx/${state.hash}`}
              target="_blank"
              rel="noreferrer"
              dir="ltr"
              className="flex relative w-fit underline break-all opacity-60"
            >
              {state.hash}
            </a>
          )}
          {state.error && (
            <div dir="ltr" className="flex relative break-all opacity-80">
              {state.error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
