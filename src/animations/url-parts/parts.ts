// URL 을 여섯 조각으로 자르고, 빠진 조각을 채우고, 바뀐 조각에 따라 다시 할 일을 셈한다 (NET-018).
export const PARTS = ["scheme", "host", "port", "path", "query", "fragment"] as const;
export type Part = (typeof PARTS)[number];
/** 조각의 글자. 적지 않은 조각은 빈 글이다. 기호(://, :, ?, #)는 뒤에 오는 조각에 붙여 둔다 */
export type Pieces = Record<Part, string>;

/** 적은 그대로 자른다. RFC 3986 부록 B 의 식에 포트를 더했다 */
const SHAPE = /^([^:/?#]+:\/\/)?([^/:?#]*)(:\d+)?([^?#]*)(\?[^#]*)?(#.*)?$/;
export function cut(url: string): Pieces {
  const [, scheme = "", host = "", port = "", path = "", query = "", fragment = ""] =
    SHAPE.exec(url) ?? [];
  return { scheme, host, port, path, query, fragment };
}
export const join = (p: Pieces) => PARTS.map((part) => p[part]).join("");

const DEFAULT_PORT: Record<string, string> = { "https://": ":443", "http://": ":80" };
/** 브라우저가 채우는 차례. 없는 조각만 채우고 호스트는 소문자로 맞춘다 */
export const FILL: readonly { part: Part; fill: (p: Pieces) => string }[] = [
  { part: "host", fill: (p) => p.host.toLowerCase() },
  { part: "scheme", fill: (p) => p.scheme || "https://" },
  { part: "port", fill: (p) => p.port || DEFAULT_PORT[p.scheme] },
  { part: "path", fill: (p) => p.path || "/" },
];
export const complete = (p: Pieces): Pieces =>
  FILL.reduce((now, { part, fill }) => ({ ...now, [part]: fill(now) }), p);

/** 열린 페이지에서 다른 URL 로 갈 때 다시 할 일 */
export interface Work {
  /** 이름을 다시 묻는다 */
  lookup: boolean;
  /** 새로 연결한다 */
  connect: boolean;
  /** 요청을 보낸다 */
  request: boolean;
}
export function workBetween(from: Pieces, to: Pieces): Work {
  const [a, b] = [complete(from), complete(to)];
  const changed = (...parts: Part[]) => parts.some((part) => a[part] !== b[part]);
  const connect = changed("scheme", "host", "port");
  return { lookup: changed("host"), connect, request: connect || changed("path", "query") };
}
