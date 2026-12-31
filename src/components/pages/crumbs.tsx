// 갈피: 본문 칸 왼쪽 위에 "운영체제 > 리눅스 > 파일 시스템 > 지금 페이지". 각 칸은 그 주제(묶음) 페이지 링크.
// 제 쪽이 없는 칸(애니메이션 모음의 묶음)은 주소가 없고 글자로만 그린다.
// 구분자 ">" 는 CSS 가 그리고 화면 읽기에서는 빠진다 (피드백 2026-12-15: 갈피를 왼쪽으로, 눌러서 들어가기).
import { QuietLink } from "@/components/quiet-link";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { keepText } from "@/lib/keep-words";

export function Crumbs({
  locale,
  items,
  current,
}: {
  locale: Locale;
  items: readonly { label: string; href?: string }[];
  current: string;
}) {
  const m = getMessages(locale);
  return (
    <nav className="crumbs" aria-label={m.crumbs.label}>
      <ol className="crumbs__list">
        {items.map(({ label, href }, i) => (
          <li key={i} className="crumbs__item">
            {href ? <QuietLink href={href}>{keepText(label)}</QuietLink> : keepText(label)}
          </li>
        ))}
        <li className="crumbs__item" aria-current="page">
          {keepText(current)}
        </li>
      </ol>
    </nav>
  );
}
