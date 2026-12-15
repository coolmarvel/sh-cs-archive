import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/shell/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "sh-cs-archive",
    template: "%s | sh-cs-archive",
  },
  description: "단계별 애니메이션으로 CS 개념을 공부하는 개인 학습 아카이브",
  authors: [{ name: "이성현 (SeongHyun Lee)" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="sh-root">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
