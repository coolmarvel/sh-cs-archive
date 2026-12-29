// 앱 골격 없이 홀로 서는 안내 쪽(404, 오류)의 문서. 주소로 언어를 알 수 없으므로 한국어 아래 영어를 함께 둔다.
import type { ReactNode } from "react";

export interface Notice {
  title: string;
  lead: string;
  actions: ReactNode;
}

export function NoticeDocument({ ko, en }: { ko: Notice; en: Notice }) {
  return (
    <html lang="ko">
      <body className="sh-root not-found">
        <main className="page">
          <h1 className="page__title">{ko.title}</h1>
          <p className="page__lead">{ko.lead}</p>
          <div className="not-found__actions">{ko.actions}</div>
          <section lang="en" className="not-found__en">
            <h2 className="not-found__title">{en.title}</h2>
            <p className="page__lead">{en.lead}</p>
            <div className="not-found__actions">{en.actions}</div>
          </section>
        </main>
      </body>
    </html>
  );
}
