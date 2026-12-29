// 어떤 경로에도 맞지 않는 주소의 404 (out/404.html, nginx error_page).
// 루트 레이아웃이 언어별로 둘이라 공통 not-found 를 둘 수 없어 global-not-found 를 쓴다 (실험 기능, next.config.ts).
import type { Metadata } from "next";
import Link from "next/link";
import { NoticeDocument } from "@/components/pages/notice-document";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | sh-cs-archive",
};

function notice(locale: Locale, home: string) {
  const { title, lead, home: label } = getMessages(locale).notFound;
  return {
    title,
    lead,
    actions: (
      <Link href={home} className="sh-btn">
        {label}
      </Link>
    ),
  };
}

export default function GlobalNotFound() {
  return <NoticeDocument ko={notice("ko", "/")} en={notice("en", "/en/")} />;
}
