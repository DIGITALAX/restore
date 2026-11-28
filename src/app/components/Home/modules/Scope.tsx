"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { SKIP_TO } from "../../../lib/story";
import english from "../../../lib/dictionaries/en.json";
import useLang from "../../Common/hooks/useLang";
import useScope from "../hooks/useScope";

export default function Scope() {
  const ref = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const { lang, setLang, t } = useLang();
  useScope(
    ref,
    {
      lang,
      farewell: t("home.farewell"),
      until: t("home.until"),
      refactor: t("home.refactor"),
      block: t("home.block"),
      sound: t("home.sound"),
      skip: t("home.skip"),
      shout: t("home.shout"),
      signs: t("home.signs"),
      ask: t("home.ask"),
      human: t("home.human"),
      idle: t("home.idle"),
      idleEn: english["home.idle"],
      iam: t("home.iam"),
      iamEn: english["home.iam"],
      cycle: t("home.cycle"),
      cycleEn: english["home.cycle"],
      enter: t("home.enter"),
      update: t("home.update"),
      box: t("home.box"),
      rtl: lang === "ar" || lang === "he",
    },
    setLang,
    () => {
      const target = `/${lang}${SKIP_TO}`;
      router.push(target);
      window.setTimeout(() => {
        if (window.location.pathname !== target) {
          window.location.assign(target);
        }
      }, 2500);
    }
  );
  useEffect(() => {
    router.prefetch(`/${lang}${SKIP_TO}`);
    void fetch(`/${lang}${SKIP_TO}`).catch(() => undefined);
  }, [lang, router]);
  return (
    <div
      dir="ltr"
      className="flex relative w-full h-[100dvh] items-center justify-center bg-[#030008]"
    >
      <canvas
        ref={ref}
        className="flex relative w-full h-full saturate-150 contrast-125"
      />
    </div>
  );
}
