// 언어 설정. 한국어가 기본이라 주소에 접두사가 없고(/learn/...), 영어는 /en 아래에 둔다(/en/learn/...).
// 정적 내보내기라 미들웨어로 언어를 고를 수 없으므로 언어마다 경로 트리를 따로 만든다 (ADR-0003).

export const LOCALES = ["ko", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ko";

/** 언어마다 값이 하나씩 있는 문자열(또는 값). 자바의 Map<Locale, T> 를 고정 키 객체로 쓴 것 */
export type Localized<T = string> = Record<Locale, T>;

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** 언어 접두사를 붙인 주소. path 는 "/" 로 시작한다 */
export function withLocale(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}/` : `/${locale}${path}`;
}

/** 주소에서 언어를 읽는다. /en 또는 /en/... 이면 영어, 나머지는 기본 언어 */
export function localeFromPath(pathname: string): Locale {
  for (const locale of LOCALES) {
    if (locale === DEFAULT_LOCALE) continue;
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return locale;
  }
  return DEFAULT_LOCALE;
}

/** 같은 페이지의 다른 언어 주소 */
export function switchLocalePath(pathname: string, to: Locale): string {
  const from = localeFromPath(pathname);
  const bare = from === DEFAULT_LOCALE ? pathname : pathname.slice(from.length + 1) || "/";
  return withLocale(to, bare.startsWith("/") ? bare : `/${bare}`);
}
