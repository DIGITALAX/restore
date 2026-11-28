"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LANGUAGES } from "../../../lib/languages";
import { SITE_TILES } from "../../../lib/site";
import useLang from "../hooks/useLang";
import usePlayer from "../hooks/usePlayer";
import Backdrop from "./Backdrop";
import Rim from "./Rim";

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t, lang, setLang } = useLang();
  const inside = path.split("/").filter(Boolean).length >= 2;
  const { playing, muted, beat, toggle, mute } = usePlayer(inside);
  const [big, setBig] = useState(false);
  if (!inside) return <>{children}</>;
  const base = `/${lang}`;
  const step = ((beat % 8) + 8) % 8;
  return (
    <div
      dir="ltr"
      className="flex relative w-full h-dvh items-center justify-center overflow-hidden bg-black"
    >
      <Backdrop />
      <div className={`flex relative caja ${big ? "caja-big" : ""}`}>
        <div className="flex caja-screen">
      <div className="flex relative crt">
        <div
          className="flex relative w-full h-full flex-col sm:flex-row crt-glow font-nerd text-xs sm:text-sm"
          style={{ zoom: big ? 1.5 : 1 }}
        >
          <div className="flex relative w-full sm:w-fit sm:min-w-28 max-h-[38%] sm:max-h-none sm:h-full shrink-0 flex-row sm:flex-col flex-wrap sm:flex-nowrap gap-x-3 gap-y-1 pl-7 pr-3 pt-7 sm:py-9 uppercase text-xs overflow-y-auto overflow-x-hidden crt-body">
            {SITE_TILES.map((tile) => {
              const on = path === `${base}${tile.href}`;
              return (
                <Link
                  key={tile.href}
                  href={`${base}${tile.href}`}
                  className={`flex relative w-fit sm:w-full px-1 whitespace-pre ${
                    on ? "crt-on" : ""
                  }`}
                >
                  {on ? "> " : ""}
                  {t(tile.label)}
                </Link>
              );
            })}
            <div className="hidden sm:flex relative w-full h-4"></div>
            <div
              onClick={() => setBig(!big)}
              className="flex relative w-fit px-1 cursor-pointer whitespace-nowrap text-brille"
            >
              {big ? "[-]" : "[+]"} {t("site.zoom")}
            </div>
            <div
              onClick={toggle}
              className="flex relative w-fit px-1 cursor-pointer whitespace-nowrap"
            >
              {playing ? "▮▮" : "▶"} {t("site.sound")}
            </div>
            <div
              onClick={mute}
              className={`flex relative w-fit px-1 cursor-pointer tracking-widest ${
                muted ? "opacity-40" : ""
              }`}
            >
              {Array.from({ length: 8 }, (_, index) =>
                playing && !muted && index <= step ? "■" : "·"
              ).join("")}
            </div>
            <Link
              href={`/${lang}`}
              className="flex relative w-fit px-1 whitespace-nowrap"
            >
              {t("site.replay")}
            </Link>
            <div className="hidden sm:flex relative w-full h-3 shrink-0"></div>
            <div className="flex relative w-full sm:w-0 sm:min-w-full shrink-0 flex-row flex-wrap gap-x-2 gap-y-0.5 px-1 pb-4 text-xs">
              {LANGUAGES.map((entry) => (
                <div
                  key={entry.code}
                  onClick={() => setLang(entry.code)}
                  className={`flex relative cursor-pointer ${
                    entry.code === lang ? "crt-on px-0.5" : "opacity-60"
                  }`}
                >
                  {entry.short}
                </div>
              ))}
            </div>
          </div>
          <div className="flex relative w-full grow min-h-0 flex-col overflow-y-auto overflow-x-hidden pl-3 pr-8 py-6 sm:py-9 crt-body">
            {children}
          </div>
        </div>
      </div>
        </div>
        <Rim />
        <div className="flex caja-glint" style={{ left: "13.6%", top: "10.6%" }}></div>
        <div
          className="flex caja-glint"
          style={{ left: "50.2%", top: "9.3%", animationDelay: "1.2s" }}
        ></div>
        <div
          className="flex caja-glint"
          style={{ left: "84.1%", top: "88.1%", animationDelay: "2.1s" }}
        ></div>
        <div
          className="flex caja-glint"
          style={{ left: "84.7%", top: "79.6%", animationDelay: "0.6s", width: "3%", height: "3%" }}
        ></div>
      </div>
    </div>
  );
}
