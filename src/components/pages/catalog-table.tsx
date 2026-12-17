// 레슨 표: 홈은 주제 | 단원 | 레슨 | 상태, 주제와 묶음 페이지는 단원 | 레슨 | 상태 (더 아래 묶음이 없으면 레슨 | 상태).
// 같은 주제, 같은 단원이 이어지는 줄은 칸을 합친다(rowspan, 계산은 lib/home-table.ts).
// 주제와 단원 이름은 그 페이지로 가는 링크다 (피드백 2026-12-15).
import Link from "next/link";
import { lessonHref, sectionHref, type LessonRef } from "@/content/catalog";
import { homeRows, topicGroups } from "@/lib/home-table";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { keepText } from "@/lib/keep-words";

export function CatalogTable({
  locale,
  refs,
  depth = 0,
  showTopic = false,
}: {
  locale: Locale;
  refs: readonly LessonRef[];
  /** 표가 보이는 단계의 깊이 (홈과 주제 페이지 0, 첫 단계 묶음 페이지 1) */
  depth?: number;
  showTopic?: boolean;
}) {
  const m = getMessages(locale);
  const rows = homeRows(refs, depth);
  const showUnit = rows.some((r) => r.unit);
  return (
    <div className="lesson__table sh-scroll">
      <table className="sh-table home-table">
        <thead>
          <tr>
            {showTopic ? <th scope="col">{m.home.topic}</th> : null}
            {showUnit ? (
              <th scope="col" className="home-table__unit">
                {m.home.unit}
              </th>
            ) : null}
            <th scope="col">{m.home.lesson}</th>
            <th scope="col" className="home-table__state">
              {m.home.state}
            </th>
          </tr>
        </thead>
        {topicGroups(rows).map((group) => (
          // 주제마다 tbody 하나: 주제 칸(th scope=rowgroup)이 이 묶음 전체의 머리글
          <tbody key={group[0].ref.topic.id}>
            {group.map(({ ref, topicSpan, unitSpan, unit, rest }) => {
              const { topic, lesson } = ref;
              const published = lesson.status === "published";
              const restText = keepText(rest.map((g) => g.title[locale]).join(" > "));
              const unitHref = unit
                ? sectionHref(locale, { topic, groups: ref.groups.slice(0, depth + 1) })
                : "";
              return (
                <tr key={`${topic.id}/${lesson.slug}`}>
                  {showTopic && topicSpan > 0 ? (
                    <th scope="rowgroup" rowSpan={topicSpan} className="home-table__topic">
                      <Link href={sectionHref(locale, { topic, groups: [] })}>
                        {keepText(topic.title[locale])}
                      </Link>
                    </th>
                  ) : null}
                  {showUnit && unitSpan > 0 ? (
                    <td rowSpan={unitSpan} className="home-table__unit">
                      {unit ? <Link href={unitHref}>{keepText(unit.title[locale])}</Link> : ""}
                    </td>
                  ) : null}
                  <td>
                    {unit ? (
                      // 넓은 화면: 단원 아래 묶음만. 좁은 화면은 단원 칸을 숨기고 단원부터 보인다
                      <span
                        className={
                          restText
                            ? "home-table__trail"
                            : "home-table__trail home-table__trail--narrow"
                        }
                      >
                        <span className="home-table__trail-unit">
                          {keepText(unit.title[locale])}
                          {restText ? " > " : ""}
                        </span>
                        {restText}
                      </span>
                    ) : restText ? (
                      <span className="home-table__trail">{restText}</span>
                    ) : null}
                    {published ? (
                      <Link href={lessonHref(locale, topic.id, lesson.slug)}>
                        {keepText(lesson.title[locale])}
                      </Link>
                    ) : (
                      <span className="text-muted">{keepText(lesson.title[locale])}</span>
                    )}
                    <span className="home-table__summary">{keepText(lesson.summary[locale])}</span>
                  </td>
                  <td className="home-table__state">
                    <span className={published ? "sh-chip sh-chip--success" : "sh-chip"}>
                      {published ? m.home.published : m.home.planned}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}
