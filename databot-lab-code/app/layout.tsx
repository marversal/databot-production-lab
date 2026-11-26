import type { Metadata } from "next";
import { Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const hud = Share_Tech_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-hud",
});

export const metadata: Metadata = {
  title: "DATABOT Production Lab",
  description:
    "Neon production console for DATABOT, LOADBOT, and classified KILLABOT.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={hud.className}>{children}</body>
    </html>
  );
}
