// 목차 검색. 주제와 묶음 페이지(레슨 목록) 이름, 레슨 제목, 주제, 키워드(개념어), 절 제목, 요약에서 찾는다.
// 띄어쓰기와 대소문자, 하이픈을 무시한다: "OSI7계층" 과 "OSI 7계층", "3way" 와 "3-way" 가 같다.

export interface SearchSection {
  id: string;
  text: string;
}

export interface SearchDoc {
  /** 주제나 묶음 페이지(레슨 목록). 제목으로만 찾고 레슨보다 앞에 둔다 */
  page?: boolean;
  /** 레슨은 소속 갈피(주제 > 묶음), 묶음 페이지는 바깥 갈피, 주제 페이지는 빈 글자 */
  topicTitle: string;
  title: string;
  /** 공개 레슨 주소. 준비 중이면 null */
  href: string | null;
  summary: string;
  keywords: string[];
  sections: SearchSection[];
}

export type HitKind = "page" | "title" | "keyword" | "section" | "summary";

export interface SearchHit {
  key: string;
  kind: HitKind;
  /** 굵은 줄에 보일 글자: 레슨 제목 또는 절 제목 */
  label: string;
  /** 둘째 줄: 주제, 맞은 키워드, 소속 레슨, 요약 */
  context: string;
  href: string | null;
}

const RANK: Record<HitKind, number> = { page: 0, title: 1, keyword: 2, section: 3, summary: 4 };

export function normalize(text: string): string {
  return text.toLowerCase().replace(/[\s\-_/.,()·:]/g, "");
}

/** 색인의 글을 다듬은 것. 한 글자 칠 때마다 수천 줄을 다시 다듬지 않게 기억한다 */
const folded = new Map<string, string>();
function fold(text: string): string {
  let out = folded.get(text);
  if (out === undefined) folded.set(text, (out = normalize(text)));
  return out;
}

export function searchDocs(docs: readonly SearchDoc[], query: string, limit = 40): SearchHit[] {
  const q = normalize(query);
  if (!q) return [];
  const hits: SearchHit[] = [];
  docs.forEach((doc, d) => {
    const matches = (text: string) => fold(text).includes(q);
    if (doc.page) {
      // 페이지는 자기 이름으로만: "운영체제" 로 찾을 때 그 아래 묶음 페이지가 모두 딸려 나오지 않게
      if (matches(doc.title))
        hits.push({
          key: `${d}:p`,
          kind: "page",
          label: doc.title,
          context: doc.topicTitle || doc.summary,
          href: doc.href,
        });
      return;
    }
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
