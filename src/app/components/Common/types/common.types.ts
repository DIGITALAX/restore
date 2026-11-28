export type LangCode =
  | "ht"
  | "es"
  | "pt"
  | "en"
  | "fr"
  | "uk"
  | "zh"
  | "ar"
  | "he";

export interface Language {
  code: LangCode;
  short: string;
  name: string;
  html: string;
  dir: "ltr" | "rtl";
}

export interface LangState {
  lang: LangCode;
  setLang: (code: LangCode) => void;
  t: (key: string) => string;
}

export interface PlayerState {
  playing: boolean;
  muted: boolean;
  beat: number;
  toggle: () => void;
  mute: () => void;
}

export interface ProseProps {
  prefix: string;
  flow: string[];
  slots?: Record<number, React.ReactNode>;
}

export interface SiteTile {
  href: string;
  label: string;
}
