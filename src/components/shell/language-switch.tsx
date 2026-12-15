"use client";

// 메뉴바의 언어 전환. 같은 페이지의 다른 언어 주소로 간다.
// 언어마다 루트 레이아웃이 달라 페이지 전체를 다시 불러오므로 Link 대신 a 를 쓴다.
import { usePathname } from "next/navigation";
import { switchLocalePath } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";

export function LanguageSwitch() {
  const pathname = usePathname();
  const locale = useLocale();
  const m = useMessages();
  const to = locale === "ko" ? "en" : "ko";
  return (
    <a
      href={switchLocalePath(pathname, to)}
      className="sh-menubar__item shell__lang"
      hrefLang={to}
      lang={to}
      data-testid="language-switch"
    >
      {m.menu.otherLanguage}
    </a>
  );
}
