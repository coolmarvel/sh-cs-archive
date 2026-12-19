// HTTP 메시지 한 통: 시작 줄과 헤더 줄 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type MsgStep =
  "req" | "res" | "bytes" | "summary" | "valid-header" | "space-400" | "duplicate" | "full-table";

export interface MsgState {
  mode: "anatomy" | "headers";
  step: MsgStep;
}

export function scenarios(locale: Locale): readonly Scenario<MsgState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "요청과 응답 구조" : "Request and response",
      frames: [
        {
          state: { mode: "anatomy", step: "req" },
          caption: ko
            ? "요청은 요청 줄, 헤더, 빈 줄 순서로 오며 길이 표시가 없어 본문은 0바이트다."
            : "A request sends start line, headers and an empty line; with no length header, the body is 0 bytes.",
        },
        {
          state: { mode: "anatomy", step: "res" },
          caption: ko
            ? "응답은 상태 줄로 시작하고 Content-Length: 12 를 보고 빈 줄 뒤 12바이트만 읽는다."
            : "A response begins with a status line; Content-Length: 12 tells the parser to read exactly 12 bytes.",
        },
        {
          state: { mode: "anatomy", step: "bytes" },
          caption: ko
            ? "파서는 글자가 아닌 바이트에서 CRLF(13, 10)를 찾아 줄을 가르고 빈 줄 뒤에 본문을 정한다."
            : "The parser splits CRLF (13, 10) on raw bytes, not Unicode text, and decides body length at the empty line.",
        },
        {
          state: { mode: "anatomy", step: "summary" },
          caption: ko
            ? "요청과 응답은 네 부분 틀이 같고, 이유 문구 OK 는 사람이 읽는 참고 글자라 프로그램은 숫자만 본다."
            : "Both share the four-part frame; clients should ignore the reason phrase and act only on the numeric code.",
        },
      ],
    },
    {
      label: ko ? "헤더 줄 규칙" : "Header line rules",
      frames: [
        {
          state: { mode: "headers", step: "valid-header" },
          caption: ko
            ? "헤더 이름은 대소문자를 가리지 않고, 값 앞뒤의 빈칸(OWS)은 떼어 내고 읽는다."
            : "Header names ignore case, and optional whitespace around the value is trimmed.",
        },
        {
          state: { mode: "headers", step: "space-400" },
          caption: ko
            ? "이름과 콜론 사이에 빈칸이 있으면 서버는 400 으로 거절해야 하며 obs-fold 도 금지다."
            : "A space before the colon must be rejected with 400, and obs-fold line folding is forbidden.",
        },
        {
          state: { mode: "headers", step: "duplicate" },
          caption: ko
            ? "같은 이름 줄은 쉼표로 합칠 수 있지만, Set-Cookie 는 합치지 않고 줄마다 따로 둔다."
            : "Repeated header lines may join with commas, except Set-Cookie which must stay separate.",
        },
        {
          state: { mode: "headers", step: "full-table" },
          caption: ko
            ? "빈 줄까지 헤더를 다 모은 뒤 처리하며, 자바 HttpHeaders 도 목록으로 담는다."
            : "Servers wait for the empty line before acting; Java HttpHeaders stores case-insensitive value lists.",
        },
      ],
    },
  ];
}

export function describe(s: MsgState): string {
  return `${s.mode}:${s.step}`;
}
