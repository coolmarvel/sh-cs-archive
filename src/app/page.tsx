import Link from "next/link";
import { TOPICS, lessonHref } from "@/content/catalog";

export default function Home() {
  return (
    <div className="page">
      <h1 className="page__title">CS 학습 아카이브</h1>
      <p className="page__lead">
        개념을 글로 읽고, 단계별 애니메이션으로 값이 어떻게 바뀌는지 한 단계씩 넘겨 보며 공부합니다.
      </p>
      <div className="lesson__table sh-scroll">
        <table className="sh-table home-table">
          <thead>
            <tr>
              <th scope="col">주제</th>
              <th scope="col">레슨</th>
              <th scope="col">상태</th>
            </tr>
          </thead>
          <tbody>
            {TOPICS.flatMap((topic) =>
              topic.lessons.map((lesson, i) => (
                <tr key={`${topic.id}/${lesson.slug}`}>
                  <td>{i === 0 ? topic.title : ""}</td>
                  <td>
                    {lesson.status === "published" ? (
                      <Link href={lessonHref(topic.id, lesson.slug)}>{lesson.title}</Link>
                    ) : (
                      <span className="text-muted">{lesson.title}</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={
                        lesson.status === "published" ? "sh-chip sh-chip--success" : "sh-chip"
                      }
                    >
                      {lesson.status === "published" ? "공개" : "준비 중"}
                    </span>
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
