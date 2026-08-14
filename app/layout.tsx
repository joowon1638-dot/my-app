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

const SITE_URL = "https://my-app-wheat-nine-27.vercel.app";
const SITE_TITLE =
  "어르신도 혼자 배우는 스마트폰 사용법 안내 | 카카오톡·문자·전화·사진 큰 글씨 무료 교육 앱";
const SITE_DESCRIPTION =
  "스마트폰을 처음 쓰는 어르신을 위한 무료 사용법 안내 앱입니다. 자판 입력, 전화 걸기, 카카오톡 문자·페이스톡, 사진 찍기까지 큰 글씨와 실제 화면 그림으로 한 번에 한 동작씩 알려주고, 이해할 때까지 AI가 더 쉬운 설명으로 몇 번이든 다시 가르쳐 드려요. 회원가입도 필요 없어요.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "스마트폰 사용법 안내",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

// 검색엔진·AI가 이 앱의 정체를 정확히 읽을 수 있도록 하는 구조화 데이터(JSON-LD).
// 화면에 실제로 있는 사실만 담는다(가짜 평점·통계 등은 넣지 않음).
const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "스마트폰 사용법 안내",
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  inLanguage: "ko",
  isAccessibleForFree: true,
  audience: {
    "@type": "Audience",
    audienceType: "스마트폰을 처음 쓰는 어르신",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {children}
        <OfflineOverlay />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
