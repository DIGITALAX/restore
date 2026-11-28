"use client";
import { usePathname } from "next/navigation";
import { createContext, useEffect } from "react";
import {
  DEFAULT_LANG,
  DICTIONARIES,
  LANGUAGES,
  LANG_STORAGE_KEY,
} from "../../../lib/languages";
import { LangCode, LangState } from "../types/common.types";

export const LangContext = createContext<LangState>({
  lang: DEFAULT_LANG,
  setLang: () => {},
  t: (key: string) => DICTIONARIES[DEFAULT_LANG][key] ?? key,
});

export default function LangProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  const routed = LANGUAGES.some((entry) => entry.code === parts[0]);
  const lang = routed ? (parts[0] as LangCode) : DEFAULT_LANG;

  useEffect(() => {
    const entry = LANGUAGES.find((item) => item.code === lang);
    if (!entry) return;
    document.documentElement.lang = entry.html;
    document.documentElement.dir = entry.dir;
  }, [lang]);

  const setLang = (code: LangCode) => {
    const rest = (routed ? parts.slice(1) : parts).join("/");
    document.cookie = `${LANG_STORAGE_KEY}=${code}; path=/; max-age=31536000; samesite=lax`;
    window.history.replaceState(null, "", `/${code}${rest ? `/${rest}` : ""}`);
  };

  const t = (key: string) =>
    DICTIONARIES[lang][key] ?? DICTIONARIES[DEFAULT_LANG][key] ?? key;

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}
