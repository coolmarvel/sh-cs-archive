// 상태 코드와 자바의 404 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type StatusStep =
  | "classes"
  | "common"
  | "unknown-471"
  | "range"
  | "server-404"
  | "java-client"
  | "java-legacy"
  | "powershell";

export interface StatusState {
  mode: "codes" | "java";
  step: StatusStep;
}

export function scenarios(locale: Locale): readonly Scenario<StatusState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "다섯 종류와 471" : "Classes & 471",
      frames: [
        {
          state: { mode: "codes", step: "classes" },
          caption: ko
            ? "상태 코드는 100 ~ 599 세 자리 수며 첫 자리가 1xx ~ 5xx 다섯 종류를 정한다."
            : "Status codes run 100 to 599; the first digit sets the class from 1xx to 5xx.",
        },
        {
          state: { mode: "codes", step: "common" },
          caption: ko
            ? "401 은 WWW-Authenticate, 405 는 Allow 가 필수(MUST)다."
            : "401 MUST send WWW-Authenticate, 405 MUST send Allow, and 429 or 503 may send Retry-After.",
        },
        {
          state: { mode: "codes", step: "unknown-471" },
          caption: ko
            ? "모르는 코드 471 을 받으면 첫 자리 4 를 보고 같은 종류 대표인 400 으로 다룬다."
            : "If a client gets an unknown code like 471, it checks the first digit and treats it as 400.",
        },
        {
          state: { mode: "codes", step: "range" },
          caption: ko
            ? "1xx 중간 응답 뒤에 최종 응답이 하나 오며, 100 ~ 599 밖은 5xx 로 다룬다."
            : "Zero or more 1xx interim replies precede one final reply; out-of-range values act as 5xx.",
        },
      ],
    },
    {
      label: ko ? "자바의 404" : "404 in Java",
      frames: [
        {
          state: { mode: "java", step: "server-404" },
          caption: ko
            ? "없는 경로를 요청하면 서버가 404 상태 줄과 153바이트 오류 HTML 본문을 돌려준다."
            : "Requesting a missing path returns 404 Not Found with a 153-byte error HTML body.",
        },
        {
          state: { mode: "java", step: "java-client" },
          caption: ko
            ? "자바 HttpClient.send 는 404 와 500 에 예외를 던지지 않고 응답 객체를 돌려준다."
            : "Java HttpClient.send does not throw on 404 or 500; it returns the response and error body as is.",
        },
        {
          state: { mode: "java", step: "java-legacy" },
          caption: ko
            ? "옛 HttpURLConnection 은 404 에 예외를 던지고 getErrorStream 을 쓴다."
            : "Legacy HttpURLConnection throws FileNotFoundException on 404; read the body via getErrorStream.",
        },
        {
          state: { mode: "java", step: "powershell" },
          caption: ko
            ? "PowerShell 5.1 은 404 에 예외를 던지고 7 은 -SkipHttpErrorCheck 가 있다."
            : "PowerShell 5.1 Invoke-WebRequest throws on 304 and 404; PowerShell 7 adds -SkipHttpErrorCheck.",
        },
      ],
    },
  ];
}

export function describe(s: StatusState): string {
  return `${s.mode}:${s.step}`;
}
