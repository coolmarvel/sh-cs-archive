"use client";

// 레슨 본문의 바깥 링크. 주소를 그대로 보이지 않고 링크 글자 + 사이트 이름 칩 + 바깥 링크 아이콘으로 그린다.
// 새 탭으로 열고, 화면 읽기 프로그램에는 "새 탭에서 열림" 을 알려 준다 (피드백 2026-12-15).
import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n/locale-context";

function IconExternal() {
  return (
    <svg
      className="ext-link__icon"
      width={12}
      height={12}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      aria-hidden="true"
    >
      <path d="M5 2.5H2.5v7h7V7" />
      <path d="M7 1.5h3.5V5M10.5 1.5 5.5 6.5" />
    </svg>
  );
}

export function hostOf(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const locale = useLocale();
  return (
    <a href={href} className="ext-link" target="_blank" rel="noopener noreferrer">
      <span className="ext-link__text">{children}</span>
      <span className="ext-link__host">{hostOf(href)}</span>
      <IconExternal />
      <span className="sr-only">
        {locale === "ko" ? "(새 탭에서 열림)" : "(opens in a new tab)"}
      </span>
    </a>
  );
}
