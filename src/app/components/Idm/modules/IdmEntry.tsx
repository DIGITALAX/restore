"use client";
import useLang from "../../Common/hooks/useLang";

const COUNT = 2;

export default function IdmEntry() {
  const { t, lang } = useLang();
  const rtl = lang === "ar" || lang === "he";
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="flex relative w-full flex-col gap-3 font-nerd"
    >
      <div className="flex relative font-dos text-3xl sm:text-4xl leading-none uppercase">
        {t("nav.world")}
      </div>
      {Array.from({ length: COUNT }, (_, index) => {
        const key = `world.${String(index + 1).padStart(2, "0")}`;
        return (
          <div key={key} className="flex relative">
            {t(key)}
          </div>
        );
      })}
    </div>
  );
}
