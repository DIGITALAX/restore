"use client";
import { ATTACK_FLOW, EXPLORER } from "../../../lib/constants";
import { shortAddress } from "../../../lib/utils";
import useLang from "../../Common/hooks/useLang";
import useFlow, { FLOW_TRACK } from "../hooks/useFlow";

export default function AttackFlow() {
  const { t } = useLang();
  const { active, spot } = useFlow(ATTACK_FLOW.length);
  return (
    <div dir="ltr" className="flex relative w-full flex-col gap-3">
      {ATTACK_FLOW.map((step, index) => {
        const done = index < active;
        const live = index === active;
        const track = Array.from({ length: FLOW_TRACK }, (_, place) =>
          done || (live && place <= spot) ? "▸" : "·"
        ).join("");
        return (
          <div
            key={index}
            className={`flex relative w-full flex-col ${
              done || live ? "" : "opacity-30"
            }`}
          >
            <div className="flex relative w-full flex-row flex-wrap gap-x-2">
              <div className="flex relative opacity-60">{step.time}</div>
              <div className="flex relative uppercase">{t(step.from)}</div>
            </div>
            <div className="flex relative w-full flex-row flex-wrap items-center gap-x-2">
              <div className="flex relative whitespace-pre tracking-widest">
                {track}
              </div>
              <div className={`flex relative px-1 ${live ? "crt-on" : ""}`}>
                {step.amount}
              </div>
            </div>
            <div className="flex relative w-full flex-row flex-wrap gap-x-2">
              <div className="flex relative uppercase">{t(step.to)}</div>
              {step.address && (
                <a
                  href={`${EXPLORER}/address/${step.address}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex relative underline opacity-60"
                >
                  {shortAddress(step.address)}
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
