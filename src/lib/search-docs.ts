// 검색 색인 파일을 받아 온다. 색인은 빌드할 때 언어마다 파일 하나로 만들어지고(app/search/[file]/route.ts),
// 처음 검색할 때 한 번만 받아 이 탭이 살아 있는 동안 함께 쓴다 (ADR-0019).
// 자바로 치면 늦게 채우는 static Map<Locale, Future<List<SearchDoc>>> 이다.
import type { Locale } from "./i18n/config";
import type { SearchDoc } from "./search";

export const searchDocsPath = (locale: Locale) => `/search/${locale}.json`;

const loading = new Map<Locale, Promise<SearchDoc[]>>();

export function loadSearchDocs(locale: Locale): Promise<SearchDoc[]> {
  const known = loading.get(locale);
  if (known) return known;
  // 파일 이름이 배포마다 같으므로, 갖고 있던 것을 쓰기 전에 바뀌었는지 늘 서버에 묻는다
  const docs = fetch(searchDocsPath(locale), { cache: "no-cache" }).then((response) => {
    if (!response.ok) throw new Error(`${searchDocsPath(locale)}: ${response.status}`);
    return response.json() as Promise<SearchDoc[]>;
  });
  loading.set(locale, docs);
  // 받지 못했으면 잊고, 다음에 다시 받는다
  docs.catch(() => loading.delete(locale));
  return docs;
}
