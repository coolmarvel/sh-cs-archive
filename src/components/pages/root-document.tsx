// 언어별 루트 레이아웃이 함께 쓰는 html 골격. (ko) 와 (en) 두 루트 레이아웃이 lang 만 바꿔 부른다.
// 자바로 치면 템플릿 메서드: 골격은 여기, 언어 값만 하위 레이아웃이 넘긴다.
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import type { Locale } from "@/lib/i18n/config";
import { LocaleProvider } from "@/lib/i18n/locale-context";
import { getMessages } from "@/lib/i18n/messages";

export function rootMetadata(locale: Locale): Metadata {
  const m = getMessages(locale);
  return {
    title: { default: m.siteName, template: `%s | ${m.siteName}` },
    description: m.siteDescription,
    authors: [{ name: locale === "ko" ? "이성현 (SeongHyun Lee)" : "SeongHyun Lee" }],
  };
}

export const rootViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale}>
      <body className="sh-root">
        <LocaleProvider locale={locale}>
          <AppShell locale={locale}>{children}</AppShell>
        </LocaleProvider>
      </body>
    </html>
  );
}
