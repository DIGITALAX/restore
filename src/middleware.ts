import { NextRequest, NextResponse } from "next/server";

const CODES = ["ht", "es", "pt", "en", "fr", "uk", "zh", "ar", "he"];
const ALIAS: Record<string, string> = { iw: "he", arz: "ar" };
const COOKIE = "mona-restore-lang";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  if (CODES.includes(first)) return NextResponse.next();
  const saved = request.cookies.get(COOKIE)?.value;
  const wanted = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => part.split(";")[0].trim().toLowerCase().split("-")[0])
    .map((code) => ALIAS[code] ?? code);
  const lang =
    saved && CODES.includes(saved)
      ? saved
      : wanted.find((code) => CODES.includes(code)) ?? "en";
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|fonts|favicon.ico|.*\\..*).*)"],
};
