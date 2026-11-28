import { notFound } from "next/navigation";
import { LANGUAGES } from "../lib/languages";

export function generateStaticParams() {
  return LANGUAGES.map((entry) => ({ lang: entry.code }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGUAGES.some((entry) => entry.code === lang)) notFound();
  return children;
}
