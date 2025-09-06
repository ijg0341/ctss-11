import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Climate Tech Summit 2025 - 기후기술 솔루션 플랫폼",
  description: "2025 CLIMATE TECH STARTUP SUMMIT 해커톤 - 실시간 기후 데이터를 활용한 혁신적인 Climate Tech 솔루션 개발 플랫폼입니다. 탄소 배출, 대기질, 에너지 전환 등 다양한 환경 데이터를 기반으로 지속가능한 미래를 만들어갑니다.",
  keywords: ["기후기술", "Climate Tech", "해커톤", "탄소중립", "지속가능성", "ESG", "그린테크"],
  authors: [{ name: "CTSS 2025 Team" }],
  openGraph: {
    title: "Climate Tech Summit 2025",
    description: "실시간 기후 데이터 기반 혁신 솔루션 플랫폼",
    type: "website",
    locale: "ko_KR",
    siteName: "CTSS 2025",
  },
  twitter: {
    card: "summary_large_image",
    title: "Climate Tech Summit 2025",
    description: "기후기술로 만드는 지속가능한 미래",
  },
  icons: {
    icon: [
      { url: "/climate-icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/climate-icon.svg",
  },
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
