// 어떤 경로에도 맞지 않는 주소의 404 (out/404.html, nginx error_page).
// 루트 레이아웃이 언어별로 둘이라 공통 not-found 를 둘 수 없어 global-not-found 를 쓴다 (실험 기능, next.config.ts).
// 주소로 언어를 알 수 없으므로 두 언어를 함께 보여 준다.
import type { Metadata } from "next";
import Link from "next/link";
import { getMessages } from "@/lib/i18n/messages";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | sh-cs-archive",
};

export default function GlobalNotFound() {
  const ko = getMessages("ko");
  const en = getMessages("en");
  return (
    <html lang="ko">
      <body className="sh-root not-found">
        <main className="page">
          <h1 className="page__title">{ko.notFound.title}</h1>
          <p className="page__lead">{ko.notFound.lead}</p>
          <div className="not-found__actions">
            <Link href="/" className="sh-btn">
              {ko.notFound.home}
            </Link>
          </div>
          <section lang="en" className="not-found__en">
            <h2 className="not-found__title">{en.notFound.title}</h2>
            <p className="page__lead">{en.notFound.lead}</p>
            <div className="not-found__actions">
              <Link href="/en/" className="sh-btn">
                {en.notFound.home}
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
