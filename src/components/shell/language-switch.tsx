"use client";

// 메뉴바의 언어 전환. 같은 페이지의 다른 언어 주소로 간다.
// 언어마다 루트 레이아웃이 달라 페이지 전체를 다시 불러오므로 Link 대신 a 를 쓴다.
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { switchLocalePath } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";

export function LanguageSwitch() {
  const pathname = usePathname();
  const locale = useLocale();
  const m = useMessages();
  const to = locale === "ko" ? "en" : "ko";
  const href = switchLocalePath(pathname, to);
  // 보던 자리도 함께 옮긴다. 시나리오, 단계, 장면의 이름은 두 언어가 같다. 절의 이름(#...)은 언어마다 달라 뺀다
  const keepPlace = ({ currentTarget }: MouseEvent<HTMLAnchorElement>) => {
    const { search, hash } = window.location;
    currentTarget.setAttribute("href", href + search + (hash.startsWith("#anim-") ? hash : ""));
  };
  return (
    <a
      href={href}
      onClick={keepPlace}
      onAuxClick={keepPlace}
      className="sh-menubar__item shell__lang"
      hrefLang={to}
      lang={to}
      data-testid="language-switch"
    >
      {m.menu.otherLanguage}
    </a>
  );
}
