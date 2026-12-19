// 본문의 끝: Content-Length 와 chunked 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type BodyStep =
  | "tcp-stream"
  | "rule-6-cl"
  | "rule-4-chunk"
  | "chunk-end"
  | "smuggling"
  | "pipe-req"
  | "head-bytes"
  | "head-trap"
  | "rule-1-win"
  | "resp-304";

export interface BodyState {
  mode: "framing" | "head";
  step: BodyStep;
}

export function scenarios(locale: Locale): readonly Scenario<BodyState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "CL 대 chunked" : "CL vs chunked",
      frames: [
        {
          state: { mode: "framing", step: "tcp-stream" },
          caption: ko
            ? "TCP 는 경계 없는 바이트 흐름이므로 HTTP 메시지 안에 본문 끝을 적어야 한다."
            : "TCP is a byte stream without message boundaries, so HTTP marks where each body ends inside the message.",
        },
        {
          state: { mode: "framing", step: "rule-6-cl" },
          caption: ko
            ? "규칙 6: Content-Length: 12 는 빈 줄 뒤 정확히 12바이트만 읽고 멈춘다."
            : "Rule 6: Content-Length: 12 reads exactly 12 decimal bytes after the empty line, then stops.",
        },
        {
          state: { mode: "framing", step: "rule-4-chunk" },
          caption: ko
            ? "규칙 4: 크기를 모를 땐 chunked 로 16진수 크기 줄(c=12, d=13)과 데이터를 보낸다."
            : "Rule 4: chunked sends hexadecimal size lines (c = 12, d = 13) before each data piece.",
        },
        {
          state: { mode: "framing", step: "chunk-end" },
          caption: ko
            ? "크기 0 인 마지막 덩어리와 빈 줄로 끝난다. gzip 압축도 chunked 로 온다(20c = 524)."
            : "A size-0 chunk and empty line end the body. Gzip streaming arrives chunked too (hex 20c = 524).",
        },
        {
          state: { mode: "framing", step: "smuggling" },
          caption: ko
            ? "규칙 3: TE 와 CL 동시 전송 금지며, 해석이 어긋나면 요청 밀반입이 된다."
            : "Rule 3: sending both TE and CL is forbidden; differing interpretations open request smuggling.",
        },
      ],
    },
    {
      label: ko ? "규칙 1: HEAD/304" : "Rule 1: HEAD/304",
      frames: [
        {
          state: { mode: "head", step: "pipe-req" },
          caption: ko
            ? "같은 연결로 HEAD /hello.txt 뒤 If-None-Match 를 붙인 GET 을 보냈다."
            : "On one TCP connection, the client sends HEAD /hello.txt followed by a conditional GET.",
        },
        {
          state: { mode: "head", step: "head-bytes" },
          caption: ko
            ? "첫 응답은 Content-Length: 12 가 있고, 빈 줄 바로 뒤에 둘째 응답이 온다."
            : "Response 1 carries 200 OK and Content-Length: 12; response 2 starts right after the empty line.",
        },
        {
          state: { mode: "head", step: "head-trap" },
          caption: ko
            ? "숫자 12 를 믿고 읽으면 둘째 응답의 앞 12바이트 HTTP/1.1 304 를 본문으로 삼킨다."
            : "Trusting 12 swallows the first 12 bytes of response 2 (HTTP/1.1 304) as a body.",
        },
        {
          state: { mode: "head", step: "rule-1-win" },
          caption: ko
            ? "규칙 1 이 최우선이다. HEAD, 1xx, 204, 304 응답은 헤더와 무관하게 빈 줄에서 끝난다."
            : "Rule 1 always wins: HEAD, 1xx, 204 and 304 responses always end at the empty line with 0 body bytes.",
        },
        {
          state: { mode: "head", step: "resp-304" },
          caption: ko
            ? "클라이언트가 요청 순서를 기억하므로 304 상태 줄을 정확히 읽고 저장한 12바이트 본문을 쓴다."
            : "Remembering which request each reply answers, the parser reads 304 cleanly and reuses the stored body.",
        },
      ],
    },
  ];
}

export function describe(s: BodyState): string {
  return `${s.mode}:${s.step}`;
}
