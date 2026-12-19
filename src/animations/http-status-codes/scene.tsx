"use client";

// 상태 코드와 자바의 404 장면 (NET-009).
import { Block, Card, Pill, ScenePlayer, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type StatusState } from "./frames";

export function HttpStatusCodesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "HTTP 상태 코드 다섯 종류와 자바 404 처리 비교"
          : "HTTP status classes and Java 404 handling"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: StatusState, v) => {
        if (s.mode === "codes") {
          const isCls = s.step === "classes";
          const isCom = s.step === "common";
          const is471 = s.step === "unknown-471";
          const isRng = s.step === "range";

          const rows: readonly CardRow[] = [
            {
              name: "1xx / 2xx",
              value: v.narrow
                ? ko
                  ? "1xx 중간 / 200, 201, 204"
                  : "1xx interim / 200, 201, 204"
                : ko
                  ? "1xx 중간(0+) / 200 OK, 201 Created, 204 No Content"
                  : "1xx interim (0+) / 200 OK, 201 Created, 204",
              tone: isCls || isRng ? "done" : undefined,
              mono: !ko,
            },
            {
              name: "3xx",
              value: v.narrow
                ? ko
                  ? "301, 302, 307, 308 / 304 캐시"
                  : "301, 302, 307, 308 / 304 cache"
                : ko
                  ? "301, 302, 307, 308 리다이렉트 / 304 캐시 유지"
                  : "301, 302, 307, 308 redirect / 304 Not Modified",
              tone: isCls ? "teal" : undefined,
              mono: !ko,
            },
            {
              name: "4xx",
              value: is471
                ? v.narrow
                  ? ko
                    ? "모르는 471 -> 400 (x00)"
                    : "Unknown 471 -> 400 (x00)"
                  : ko
                    ? "모르는 코드 471 -> 400 (같은 종류 x00)으로 처리"
                    : "Unknown 471 -> treated as 400 (x00 of class)"
                : v.narrow
                  ? "400, 401, 403, 404, 405, 429"
                  : "400, 401(WWW-Auth), 403, 404, 405(Allow), 429",
              tone: is471 ? "focus" : isCom ? "active" : undefined,
              mono: !ko,
            },
            {
              name: "5xx",
              value: isRng
                ? v.narrow
                  ? ko
                    ? "100 ~ 599 밖 -> 5xx 취급"
                    : "Outside 100..599 -> 5xx"
                  : ko
                    ? "100 ~ 599 범위 밖 잘못된 값 -> 5xx 로 취급"
                    : "Outside 100..599 -> invalid, treat as 5xx"
                : v.narrow
                  ? ko
                    ? "500 내부, 502 게이트웨이, 503 점검"
                    : "500, 502 Bad GW, 503 Unavail"
                  : ko
                    ? "500 내부 오류, 502 Bad Gateway, 503 점검(Retry-After)"
                    : "500 Internal, 502 Bad Gateway, 503 Unavailable",
              tone: isRng || isCom ? "danger" : undefined,
              mono: !ko,
            },
          ];

          return (
            <>
              <Block
                key="b-1xx"
                x={v.pick(124, 48)}
                y={v.pick(104, 78)}
                w={v.pick(146, 66)}
                h={v.pick(66, 52)}
                depth={v.pick(8, 5)}
                tone={isCls || isRng ? "teal" : "idle"}
                lift={isRng}
                label="1xx"
                sub={ko ? "정보" : "Info"}
                mono
                size={v.pick(16, 12)}
              />
              <Block
                key="b-2xx"
                x={v.pick(302, 124)}
                y={v.pick(104, 78)}
                w={v.pick(146, 66)}
                h={v.pick(66, 52)}
                depth={v.pick(8, 5)}
                tone={isCls || isCom ? "done" : "idle"}
                lift={isCls}
                label="2xx"
                sub={ko ? "성공" : "OK"}
                mono
                size={v.pick(16, 12)}
              />
              <Block
                key="b-3xx"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(146, 66)}
                h={v.pick(66, 52)}
                depth={v.pick(8, 5)}
                tone={isCls ? "active" : "idle"}
                lift={isCls}
                label="3xx"
                sub={ko ? "이동" : "Redir"}
                mono
                size={v.pick(16, 12)}
              />
              <Block
                key="b-4xx"
                x={v.pick(658, 276)}
                y={v.pick(104, 78)}
                w={v.pick(146, 66)}
                h={v.pick(66, 52)}
                depth={v.pick(8, 5)}
                tone={is471 ? "focus" : isCom ? "active" : "idle"}
                lift={is471 || isCom}
                label={is471 ? "471" : "4xx"}
                sub={is471 ? "-> 400" : ko ? "클라" : "Client"}
                mono
                size={v.pick(16, 12)}
              />
              <Block
                key="b-5xx"
                x={v.pick(836, 352)}
                y={v.pick(104, 78)}
                w={v.pick(146, 66)}
                h={v.pick(66, 52)}
                depth={v.pick(8, 5)}
                tone={isRng || isCom ? "danger" : "idle"}
                lift={isRng}
                label="5xx"
                sub={ko ? "서버" : "Server"}
                mono
                size={v.pick(16, 12)}
              />

              <Card
                key="card-status"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(760, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "RFC 9110 15절 상태 코드 종류와 대표 코드" : "RFC 9110 sec 15 status classes"
                }
                rows={rows}
              />

              <Pill
                key="pill-status"
                x={v.pick(480, 200)}
                y={v.pick(444, 384)}
                text={
                  is471
                    ? v.narrow
                      ? ko
                        ? "모르는 코드 471 -> 400 처럼 처리"
                        : "Unknown 471 -> treat as 400"
                      : ko
                        ? "뒤 두 자리에는 분류 뜻이 없으며, 모르는 코드는 첫 자리의 x00 으로 다룬다"
                        : "Only the first digit classifies; unknown codes fall back to x00 (471 -> 400)"
                    : isCom
                      ? v.narrow
                        ? ko
                          ? "401 인증 부족 / 403 권한 거절"
                          : "401 needs auth / 403 refused"
                        : ko
                          ? "401 은 인증 누락(WWW-Authenticate 필수), 403 은 같은 인증으로 다시 보내도 거절"
                          : "401 lacks valid auth (MUST send WWW-Authenticate); 403 refuses even with same auth"
                      : isRng
                        ? v.narrow
                          ? ko
                            ? "1xx(0개 이상) + 최종 응답 1개"
                            : "0+ 1xx replies + 1 final reply"
                          : ko
                            ? "요청 하나에는 1xx 중간 응답이 0개 이상 오고, 최종 응답은 정확히 하나다"
                            : "One request receives zero or more 1xx interim replies plus exactly one final reply"
                        : v.narrow
                          ? ko
                            ? "첫 자리가 5개 종류를 정한다"
                            : "First digit defines the 5 classes"
                          : ko
                            ? "상태 코드는 100 ~ 599 세 자리 정수이며, 첫 자리가 응답의 종류를 정한다"
                            : "Status codes are three-digit integers 100-599 classified by their first digit"
                }
                tone={is471 ? "focus" : isRng ? "danger" : isCom ? "active" : "done"}
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Java HttpClient vs HttpURLConnection vs PowerShell on 404
        const isSrv = s.step === "server-404";
        const isCli = s.step === "java-client";
        const isLeg = s.step === "java-legacy";
        const isPs = s.step === "powershell";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "응답" : "Reply",
            value: "HTTP/1.1 404 Not Found (153 B HTML)",
            tone: isSrv ? "focus" : undefined,
          },
          {
            name: "HttpClient",
            value: v.narrow
              ? ko
                ? "예외 없음 -> 404 + body 153 B"
                : "No throw -> 404 + 153 B body"
              : ko
                ? "예외 없음 -> statusCode() 404 + body() 153 B"
                : "No exception -> statusCode() 404 + body() 153 B",
            tone: isCli ? "done" : undefined,
            mono: !ko,
          },
          {
            name: "HttpURLConn",
            value: v.narrow
              ? ko
                ? "예외 발생 / getErrorStream()"
                : "Throws / use getErrorStream()"
              : ko
                ? "getInputStream() -> FileNotFoundException / getErrorStream()"
                : "getInputStream() throws / read getErrorStream()",
            tone: isLeg ? "danger" : undefined,
            mono: !ko,
          },
          {
            name: "PowerShell",
            value: v.narrow
              ? ko
                ? "5.1 예외 / 7 -SkipHttpErrorCheck"
                : "5.1 throw / PS 7 Skip flag"
              : ko
                ? "5.1 WebException(304, 404) / 7 -SkipHttpErrorCheck"
                : "5.1 throws (304, 404) / PS 7 -SkipHttpErrorCheck",
            tone: isPs ? "teal" : undefined,
            mono: !ko,
          },
        ];

        return (
          <>
            <Block
              key="b-404-modern"
              x={v.pick(268, 108)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isCli ? "done" : "idle"}
              lift={isCli}
              label={v.narrow ? "HttpClient (JDK 11+)" : "java.net.http.HttpClient"}
              sub={
                ko
                  ? "404, 500 -> 응답 반환"
                  : v.narrow
                    ? "404/500 -> returns"
                    : "404, 500 -> returns reply"
              }
              mono
              size={v.pick(15, 12)}
            />
            <Block
              key="b-404-legacy"
              x={v.pick(692, 292)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isLeg ? "danger" : isPs ? "teal" : "idle"}
              lift={isLeg || isPs}
              label={isPs ? "PowerShell 5.1" : "HttpURLConnection"}
              sub={isPs ? "WebException (304/404)" : "FileNotFoundException"}
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-java-404"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko ? "404 Not Found 를 받은 클라이언트별 동작" : "Client behavior on 404 Not Found"
              }
              rows={rows}
            />

            <Pill
              key="pill-java-404"
              x={v.pick(480, 200)}
              y={v.pick(444, 384)}
              text={
                isCli
                  ? v.narrow
                    ? ko
                      ? "HttpClient: statusCode() 직접 확인"
                      : "HttpClient: check statusCode()"
                    : ko
                      ? "HttpClient 는 404 와 500 도 정상 반환하므로 성공 여부는 statusCode() 로 직접 판정한다"
                      : "HttpClient returns 404 and 500 normally; your code checks statusCode()"
                  : isLeg
                    ? v.narrow
                      ? ko
                        ? "오류 본문은 getErrorStream() 읽기"
                        : "Read error body via getErrorStream()"
                      : ko
                        ? "옛 HttpURLConnection 은 404 에 예외를 던지므로 오류 페이지는 getErrorStream() 으로 읽는다"
                        : "Legacy HttpURLConnection throws on 404; read the error page from getErrorStream()"
                    : isPs
                      ? v.narrow
                        ? ko
                          ? "PS 5.1 curl 은 별칭, 진짜는 curl.exe"
                          : "PS 5.1 curl is alias; use curl.exe"
                        : ko
                          ? "윈도우 PowerShell 5.1 에서 curl 은 Invoke-WebRequest 별칭이므로 진짜 curl 은 curl.exe 로 부른다"
                          : "In PowerShell 5.1 curl aliases Invoke-WebRequest; call curl.exe for real curl"
                      : v.narrow
                        ? ko
                          ? "404 본문에도 서버 오류 페이지 153 B"
                          : "404 reply carries 153 B error page"
                        : ko
                          ? "HTTP 404 는 통신 실패가 아니라 서버가 돌려준 정상 HTTP 응답이며 오류 본문이 함께 온다"
                          : "HTTP 404 is a valid HTTP response from the server, complete with an error body"
              }
              tone={isCli ? "done" : isLeg ? "danger" : isPs ? "teal" : "focus"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
