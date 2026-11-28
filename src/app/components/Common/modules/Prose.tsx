"use client";
import useLang from "../hooks/useLang";
import { ProseProps } from "../types/common.types";

export const mark = (text: string) =>
  text.split(/(\[[^\]]+\]|`[^`]+`)/).map((part, index) =>
    part.startsWith("[") ? (
      <span key={index} className="text-brille">
        {part}
      </span>
    ) : part.startsWith("`") ? (
      <span key={index} dir="ltr" className="text-brille break-all">
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    )
  );

export default function Prose({ prefix, flow, slots }: ProseProps) {
  const { t } = useLang();
  return (
    <div className="flex relative w-full flex-col gap-3">
      {flow.map((kind, index) => {
        const order = index + 1;
        const key = `${prefix}.${String(order).padStart(2, "0")}`;
        const lines = t(key).split("\n");
        if (kind === "skip") return null;
        return (
          <div key={key} className="flex relative w-full flex-col gap-3">
            {kind === "big" ? (
              <div className="flex relative pt-6 font-dos text-3xl leading-none uppercase text-brille">
                {t(key)}
              </div>
            ) : kind === "head" ? (
              <div className="flex relative pt-4 font-dos text-2xl leading-none uppercase">
                {t(key)}
              </div>
            ) : kind === "sub" ? (
              <div className="flex relative w-fit px-1 uppercase crt-on">
                {t(key)}
              </div>
            ) : kind === "math" ? (
              <div className="flex relative w-full flex-col px-3 uppercase text-brille">
                {lines.map((line, row) => (
                  <div key={row} className="flex relative">
                    {line}
                  </div>
                ))}
              </div>
            ) : kind === "list" ? (
              <div className="flex relative w-full flex-col gap-1 px-2">
                {lines.map((line, row) => (
                  <div key={row} className="flex relative w-full flex-row gap-2">
                    <div className="flex relative shrink-0 text-brille">▪</div>
                    <div className="block relative w-full">{mark(line)}</div>
                  </div>
                ))}
              </div>
            ) : kind === "table" || kind === "rows" ? (
              <div className="flex relative w-full flex-col">
                {lines.map((line, row) => (
                  <div
                    key={row}
                    className={`flex relative w-full flex-row gap-3 py-0.5 border-b border-white/15 ${
                      kind === "table" && row === 0 ? "uppercase opacity-60" : ""
                    }`}
                  >
                    {line.split("|").map((cell, place) => (
                      <div
                        key={place}
                        className={`block relative min-w-0 ${
                          place === 0 ? "flex-[2]" : "flex-[3]"
                        }`}
                      >
                        {mark(cell.trim())}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="block relative w-full">{mark(t(key))}</div>
            )}
            {slots?.[order]}
          </div>
        );
      })}
    </div>
  );
}
