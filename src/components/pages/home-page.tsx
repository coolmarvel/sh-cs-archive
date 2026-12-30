// 홈: 주제 > 단원 > 레슨 표. 두 언어의 page.tsx 가 locale 만 넘겨 부른다.
import { allLessons } from "@/content/catalog";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { tableRows } from "@/lib/home-table";
import { CatalogTable } from "./catalog-table";

export function HomePage({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  return (
    <div className="page">
      <h1 className="page__title">{m.home.title}</h1>
      <p className="page__lead">{m.home.lead}</p>
      <CatalogTable groups={tableRows(allLessons(), 0, locale)} />
    </div>
  );
}
