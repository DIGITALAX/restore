import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Shell from "./components/Common/modules/Shell";

export const metadata: Metadata = {
  title: {
    default: "Restore",
    template: "%s | Restore",
  },
  description:
    "27 August 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
