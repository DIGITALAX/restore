import { LangCode, Language } from "../components/Common/types/common.types";
import ar from "./dictionaries/ar.json";
import en from "./dictionaries/en.json";
import es from "./dictionaries/es.json";
import fr from "./dictionaries/fr.json";
import he from "./dictionaries/he.json";
import ht from "./dictionaries/ht.json";
import pt from "./dictionaries/pt.json";
import uk from "./dictionaries/uk.json";
import zh from "./dictionaries/zh.json";

export const DEFAULT_LANG: LangCode = "en";
export const LANG_STORAGE_KEY = "mona-restore-lang";

export const LANGUAGES: Language[] = [
  { code: "ht", short: "HT", name: "Kreyòl ayisyen", html: "ht", dir: "ltr" },
  { code: "es", short: "ES", name: "Castellano", html: "es", dir: "ltr" },
  { code: "pt", short: "PT", name: "Português (Brasil)", html: "pt-BR", dir: "ltr" },
  { code: "en", short: "EN", name: "English", html: "en", dir: "ltr" },
  { code: "fr", short: "FR", name: "Français", html: "fr", dir: "ltr" },
  { code: "uk", short: "UA", name: "Українська", html: "uk", dir: "ltr" },
  { code: "zh", short: "ZH", name: "普通话", html: "zh-Hans", dir: "ltr" },
  { code: "ar", short: "AR", name: "مصري", html: "arz", dir: "rtl" },
  { code: "he", short: "HE", name: "עברית", html: "he", dir: "rtl" },
];

export const BROWSER_CODES: Record<string, LangCode> = {
  ht: "ht",
  es: "es",
  pt: "pt",
  en: "en",
  fr: "fr",
  uk: "uk",
  zh: "zh",
  ar: "ar",
  arz: "ar",
  he: "he",
  iw: "he",
};

export const DICTIONARIES: Record<LangCode, Record<string, string>> = {
  ht,
  es,
  pt,
  en,
  fr,
  uk,
  zh,
  ar,
  he,
};
