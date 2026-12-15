// 홈: 주제 > 단원 > 레슨 표. 두 언어의 page.tsx 가 locale 만 넘겨 부른다.
// 같은 주제, 같은 단원이 이어지는 줄은 칸을 합친다(rowspan, 계산은 lib/home-table.ts).
import Link from "next/link";
import { allLessons, lessonHref } from "@/content/catalog";
import { homeRows, topicGroups } from "@/lib/home-table";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

export function HomePage({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  return (
    <div className="page">
      <h1 className="page__title">{m.home.title}</h1>
      <p className="page__lead">{m.home.lead}</p>
      <div className="lesson__table sh-scroll">
        <table className="sh-table home-table">
          <thead>
            <tr>
              <th scope="col">{m.home.topic}</th>
              <th scope="col" className="home-table__unit">
                {m.home.unit}
              </th>
              <th scope="col">{m.home.lesson}</th>
              <th scope="col" className="home-table__state">
                {m.home.state}
              </th>
            </tr>
          </thead>
          {topicGroups(homeRows(allLessons())).map((rows) => (
            // 주제마다 tbody 하나: 주제 칸(th scope=rowgroup)이 이 묶음 전체의 머리글
            <tbody key={rows[0].ref.topic.id}>
              {rows.map(({ ref, topicSpan, unitSpan, unit, rest }) => {
                const { topic, lesson } = ref;
                const published = lesson.status === "published";
                const restText = rest.map((g) => g.title[locale]).join(" > ");
                return (
                  <tr key={`${topic.id}/${lesson.slug}`}>
                    {topicSpan > 0 ? (
                      <th scope="rowgroup" rowSpan={topicSpan} className="home-table__topic">
                        {topic.title[locale]}
                      </th>
                    ) : null}
                    {unitSpan > 0 ? (
                      <td rowSpan={unitSpan} className="home-table__unit">
                        {unit ? unit.title[locale] : ""}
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
                            {unit.title[locale]}
                            {restText ? " > " : ""}
                          </span>
                          {restText}
                        </span>
                      ) : null}
                      {published ? (
                        <Link href={lessonHref(locale, topic.id, lesson.slug)}>
                          {lesson.title[locale]}
                        </Link>
                      ) : (
                        <span className="text-muted">{lesson.title[locale]}</span>
                      )}
                      <span className="home-table__summary">{lesson.summary[locale]}</span>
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
    </div>
  );
}
