// 목차 검색. 레슨 제목, 주제, 키워드(개념어), 절 제목, 요약에서 찾는다.
// 띄어쓰기와 대소문자, 하이픈을 무시한다: "OSI7계층" 과 "OSI 7계층", "3way" 와 "3-way" 가 같다.

export interface SearchSection {
  id: string;
  text: string;
}

export interface SearchDoc {
  topicTitle: string;
  title: string;
  /** 공개 레슨 주소. 준비 중이면 null */
  href: string | null;
  summary: string;
  keywords: string[];
  sections: SearchSection[];
}

export type HitKind = "title" | "keyword" | "section" | "summary";

export interface SearchHit {
  key: string;
  kind: HitKind;
  /** 굵은 줄에 보일 글자: 레슨 제목 또는 절 제목 */
  label: string;
  /** 둘째 줄: 주제, 맞은 키워드, 소속 레슨, 요약 */
  context: string;
  href: string | null;
}

const RANK: Record<HitKind, number> = { title: 0, keyword: 1, section: 2, summary: 3 };

export function normalize(text: string): string {
  return text.toLowerCase().replace(/[\s\-_/.,()·:]/g, "");
}

export function searchDocs(docs: readonly SearchDoc[], query: string, limit = 40): SearchHit[] {
  const q = normalize(query);
  if (!q) return [];
  const hits: SearchHit[] = [];
  docs.forEach((doc, d) => {
    const matches = (text: string) => normalize(text).includes(q);
    const titleHit = matches(doc.title) || matches(doc.topicTitle);
    if (titleHit) {
      hits.push({
        key: `${d}:t`,
        kind: "title",
        label: doc.title,
        context: doc.topicTitle,
        href: doc.href,
      });
    } else {
      const keyword = doc.keywords.find(matches);
      if (keyword) {
        hits.push({
          key: `${d}:k`,
          kind: "keyword",
          label: doc.title,
          context: keyword,
          href: doc.href,
        });
      } else if (matches(doc.summary)) {
        hits.push({
          key: `${d}:m`,
          kind: "summary",
          label: doc.title,
          context: doc.summary,
          href: doc.href,
        });
      }
    }
    doc.sections.forEach((section, s) => {
      if (!matches(section.text)) return;
      hits.push({
        key: `${d}:s${s}`,
        kind: "section",
        label: section.text,
        context: doc.title,
        href: doc.href ? `${doc.href}#${section.id}` : null,
      });
    });
  });
  return hits
    .map((hit, i) => ({ hit, i }))
    .sort((a, b) => RANK[a.hit.kind] - RANK[b.hit.kind] || a.i - b.i)
    .slice(0, limit)
    .map(({ hit }) => hit);
}
