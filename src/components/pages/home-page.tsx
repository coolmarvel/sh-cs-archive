// 홈: 주제와 레슨 표. 두 언어의 page.tsx 가 locale 만 넘겨 부른다.
import Link from "next/link";
import { TOPICS, lessonHref } from "@/content/catalog";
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
              <th scope="col">{m.home.lesson}</th>
              <th scope="col">{m.home.state}</th>
            </tr>
          </thead>
          <tbody>
            {TOPICS.flatMap((topic) =>
              topic.lessons.map((lesson, i) => {
                const published = lesson.status === "published";
                return (
                  <tr key={`${topic.id}/${lesson.slug}`}>
                    <td>{i === 0 ? topic.title[locale] : ""}</td>
                    <td>
                      {published ? (
                        <Link href={lessonHref(locale, topic.id, lesson.slug)}>
                          {lesson.title[locale]}
                        </Link>
                      ) : (
                        <span className="text-muted">{lesson.title[locale]}</span>
                      )}
                      <span className="home-table__summary">{lesson.summary[locale]}</span>
                    </td>
                    <td>
                      <span className={published ? "sh-chip sh-chip--success" : "sh-chip"}>
                        {published ? m.home.published : m.home.planned}
                      </span>
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
