// 지속 연결, 파이프라이닝, 쿠키 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type PersistStep =
  | "keep-alive"
  | "close-v10"
  | "drain-body"
  | "pipelining"
  | "stateless"
  | "cookies"
  | "connect-each"
  | "keep-pool";

export interface PersistState {
  mode: "reuse" | "state";
  step: PersistStep;
}

export function scenarios(locale: Locale): readonly Scenario<PersistState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "지속 연결, 순서" : "Persistence",
      frames: [
        {
          state: { mode: "reuse", step: "keep-alive" },
          caption: ko
            ? "HTTP/1.1 은 기본이 지속 연결이라 응답이 끝나도 TCP 를 닫지 않고 다음 요청을 보낸다."
            : "HTTP/1.1 connections are persistent by default, reusing one TCP socket across requests.",
        },
        {
          state: { mode: "reuse", step: "close-v10" },
          caption: ko
            ? "close 가 오면 응답 뒤 닫고, HTTP/1.0 은 keep-alive 가 있어야 이어 간다."
            : "Connection: close ends the socket after the reply; HTTP/1.0 stays open only with keep-alive.",
        },
        {
          state: { mode: "reuse", step: "drain-body" },
          caption: ko
            ? "연결을 다시 쓰려면 모든 메시지에 끝 표시가 있어야 하고, 남은 본문을 끝까지 읽어야 한다."
            : "Reusing a socket requires explicit message framing and draining each full body before the next.",
        },
        {
          state: { mode: "reuse", step: "pipelining" },
          caption: ko
            ? "파이프라이닝은 응답을 받은 순서대로 보내야 해(MUST) 앞 요청이 늦으면 뒤도 모두 기다린다."
            : "Pipelining requires ordered responses (MUST), so a slow first reply blocks later ones.",
        },
      ],
    },
    {
      label: ko ? "쿠키와 연결 풀" : "Cookies & pool",
      frames: [
        {
          state: { mode: "state", step: "stateless" },
          caption: ko
            ? "HTTP 는 상태 없는 프로토콜이라 같은 연결로 온 두 요청도 같은 사용자로 가정하지 않는다."
            : "HTTP is stateless: a server must not assume two requests on one socket come from the same user.",
        },
        {
          state: { mode: "state", step: "cookies" },
          caption: ko
            ? "서버가 Set-Cookie 를 내려 주면 브라우저는 다음 요청마다 Cookie 헤더로 상태를 실어 보낸다."
            : "When the server sends Set-Cookie, the browser attaches that value in Cookie on later requests.",
        },
        {
          state: { mode: "state", step: "connect-each" },
          caption: ko
            ? "요청마다 클라이언트를 새로 만들면 보관한 연결이 없어 매번 TCP 핸드셰이크부터 한다."
            : "A client created anew for each request has no kept connection, so every request starts with a TCP handshake.",
        },
        {
          state: { mode: "state", step: "keep-pool" },
          caption: ko
            ? "응답을 다 읽은 연결을 보관해 두면 같은 서버로 가는 다음 요청이 그 연결을 다시 쓴다."
            : "Keeping fully read connections in a pool lets the next request to that server reuse one.",
        },
      ],
    },
  ];
}

export function describe(s: PersistState): string {
  return `${s.mode}:${s.step}`;
}
