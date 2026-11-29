import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { themeInitScript } from "@/components/layout/ThemeToggle";
import { Providers } from "@/components/auth/Providers";

export const metadata: Metadata = {
  title: { default: "EngQuiz — Học tiếng Anh mỗi ngày", template: "%s · EngQuiz" },
  description:
    "Khoá tiếng Anh A1 trong 20 ngày, trò chơi từ vựng và ngữ pháp, kiểm tra trình độ, ôn thẻ và trò chuyện cùng AI.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0f1f" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&family=Charis+SIL:wght@400;700&display=swap"
        />
      </head>
      <body className="min-h-dvh">
        <Providers>
          <Header />
          <main className="mx-auto max-w-6xl px-4 pb-12 pt-6 md:pb-16">{children}</main>
          <SiteFooter />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
