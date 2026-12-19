// HTTP/2, HTTP/3 과 자바 HttpClient 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type H2Step =
  | "semantics"
  | "http2-frames"
  | "http3-quic"
  | "h2-forbidden"
  | "h2c-deprecated"
  | "java-sends-h2c"
  | "java-v11"
  | "java-post-cl";

export interface H2State {
  mode: "versions" | "java";
  step: H2Step;
}

export function scenarios(locale: Locale): readonly Scenario<H2State>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "HTTP/1.1, 2, 3" : "HTTP/1.1, 2 & 3",
      frames: [
        {
          state: { mode: "versions", step: "semantics" },
          caption: ko
            ? "메서드, 상태 코드, 헤더의 뜻(RFC 9110)은 그대로고 버전마다 바이트로 싣는 방식만 바뀐다."
            : "HTTP semantics (RFC 9110) stay identical; each version only changes how bytes are framed.",
        },
        {
          state: { mode: "versions", step: "http2-frames" },
          caption: ko
            ? "HTTP/2 는 TCP 위 이진 프레임과 다중 스트림, :method/:status 가짜 헤더를 쓴다."
            : "HTTP/2 multiplexes binary frames on TCP and uses :method, :authority and :status pseudo-headers.",
        },
        {
          state: { mode: "versions", step: "http3-quic" },
          caption: ko
            ? "HTTP/3 은 UDP 위 QUIC 을 써서 다중 스트림을 나르며 상태 줄의 이유 문구가 없다."
            : "HTTP/3 runs binary frames over QUIC on UDP with independent streams and no reason phrase.",
        },
        {
          state: { mode: "versions", step: "h2-forbidden" },
          caption: ko
            ? "HTTP/2 는 대문자 이름과 Connection, Transfer-Encoding 등이 금지다."
            : "HTTP/2 forbids uppercase header names and Connection, Keep-Alive, Transfer-Encoding or Upgrade.",
        },
      ],
    },
    {
      label: ko ? "자바 HttpClient" : "Java HttpClient",
      frames: [
        {
          state: { mode: "java", step: "h2c-deprecated" },
          caption: ko
            ? "평문 h2c 는 RFC 9113 에서 폐기됐지만 자바 21 기본값은 HTTP/2 선호다."
            : "RFC 9113 deprecated cleartext Upgrade: h2c, yet Java 21 HttpClient still prefers HTTP/2 by default.",
        },
        {
          state: { mode: "java", step: "java-sends-h2c" },
          caption: ko
            ? "그래서 http:// 요청마다 HTTP2-Settings 와 Upgrade: h2c 줄을 함께 보낸다."
            : "On http:// URLs, Java sends Connection: Upgrade, HTTP2-Settings and Upgrade: h2c each request.",
        },
        {
          state: { mode: "java", step: "java-v11" },
          caption: ko
            ? "서버가 무시하면 HTTP_1_1 이 오며 .version(HTTP_1_1) 로 Upgrade 줄을 끈다."
            : "nginx ignores it and replies HTTP_1_1; setting .version(HTTP_1_1) stops sending Upgrade headers.",
        },
        {
          state: { mode: "java", step: "java-post-cl" },
          caption: ko
            ? "POST 본문은 Content-Length 가 자동 추가되고 Content-Type 은 직접 넣는다."
            : "On POST, HttpClient adds Content-Length automatically while caller code sets Content-Type.",
        },
      ],
    },
  ];
}

export function describe(s: H2State): string {
  return `${s.mode}:${s.step}`;
}
