// 첫 방문에 드는 시간의 셈 (ms). 기억해 둔 것이 없고, 30 kB 페이지를 두 번에 나눠 받는다.

/** 길과 서버: 이름을 묻는 데 드는 시간, 웹 서버까지의 왕복, 앱이 페이지를 만드는 시간 */
export interface Road {
  dns: number;
  rtt: number;
  app: number;
}

/** 이름 묻기, 연결(TCP), 열쇠 맞추기(TLS), 둘을 한 번에(QUIC), 요청, 나머지 */
export type Leg = "dns" | "tcp" | "tls" | "quic" | "ask" | "rest";

export interface Span {
  leg: Leg;
  from: number;
  until: number;
}

/** 연결을 여는 왕복들: HTTP/2 는 둘, HTTP/3 은 하나 */
export const OPENING = { h2: ["tcp", "tls"], h3: ["quic"] } as const;
export type Version = keyof typeof OPENING;

/** 구간들이 앞뒤로 이어진다. 요청의 왕복 안에서 앱이 일한다 */
export function visit({ dns, rtt, app }: Road, version: Version = "h2"): Span[] {
  let at = 0;
  return (["dns", ...OPENING[version], "ask", "rest"] as const).map((leg) => {
    const from = at;
    at += leg === "dns" ? dns : leg === "ask" ? rtt + app : rtt;
    return { leg, from, until: at };
  });
}

/** 웹 서버와의 왕복. 이름 묻기는 넣지 않는다 */
export const trips = (spans: readonly Span[]) => spans.filter(({ leg }) => leg !== "dns").length;

export const total = (road: Road, version?: Version) => visit(road, version).at(-1)!.until;
