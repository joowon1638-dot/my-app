import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import OfflineOverlay from "./components/OfflineOverlay";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "스마트폰 사용법 안내",
  description: "어르신을 위한 스마트폰 사용법 안내 앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {children}
        <OfflineOverlay />
      </body>
    </html>
  );
}
