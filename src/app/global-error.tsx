"use client";

// 화면 스크립트가 던진 오류로 쪽 전체가 멈췄을 때의 화면. Next 의 기본 화면은 영어뿐이라 대신한다.
// 파일을 못 받은 것이면 lib/recover-files.ts 가 몇 초 안에 쪽을 저절로 다시 연다 (ADR-0020).
import { NoticeDocument } from "@/components/pages/notice-document";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import "./globals.css";

function notice(locale: Locale, home: string) {
  const { title, lead, reload, home: label } = getMessages(locale).broken;
  return {
    title,
    lead,
    actions: (
      <>
        <button type="button" className="sh-btn" onClick={() => window.location.reload()}>
          {reload}
        </button>{" "}
        {/* 라우터도 멈춘 뒤라 Link 가 아니라 쪽 전체를 새로 여는 링크를 쓴다 */}
        <a href={home} className="sh-btn">
          {label}
        </a>
      </>
    ),
  };
}

export default function GlobalError() {
  return <NoticeDocument ko={notice("ko", "/")} en={notice("en", "/en/")} />;
}
