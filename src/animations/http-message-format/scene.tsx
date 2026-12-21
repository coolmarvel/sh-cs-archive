"use client";

// HTTP 메시지 한 통: 시작 줄과 헤더 줄 장면 (NET-009).
import { Block, Card, Pill, ScenePlayer, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MsgState } from "./frames";

export function HttpMessageFormatScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "HTTP/1.1 메시지 네 부분과 헤더 줄 규칙" : "HTTP/1.1 message parts and header rules"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MsgState, v) => {
        if (s.mode === "anatomy") {
          const isReq = s.step === "req";
          const isRes = s.step === "res";
          const isBytes = s.step === "bytes";
          const isSum = s.step === "summary";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "1 시작 줄" : "1 Start",
              value: isReq ? "GET /hello.txt HTTP/1.1 (25 B)" : "HTTP/1.1 200 OK (17 B)",
              tone: isReq || isRes ? "active" : undefined,
            },
            {
              name: ko ? "2 헤더" : "2 Headers",
              value: isReq ? "Host, User-Agent, Accept (59 B)" : "Content-Type, Length: 12, ETag",
              tone: isBytes ? "focus" : undefined,
            },
            {
              name: ko ? "3 빈 줄" : "3 Empty",
              value: "CRLF = 0x0D 0x0A (2 B)",
              tone: isBytes ? "teal" : undefined,
            },
            {
              name: ko ? "4 본문" : "4 Body",
              value: isReq
                ? ko
                  ? "0 B (길이 표시 없음)"
                  : "0 B (no length header)"
                : '12 B ("hello, http\\n")',
              tone: isRes || isSum ? "done" : undefined,
              mono: !isReq || !ko,
            },
          ];

          return (
            <>
              <Block
                key="b-start"
                x={v.pick(155, 62)}
                y={v.pick(104, 78)}
                w={v.pick(190, 82)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isReq || isRes ? "active" : "idle"}
                lift={isReq || isRes}
                label={ko ? "1. 시작 줄" : "1. Start"}
                sub={isReq ? "GET /..." : "200 OK"}
                mono
                size={v.pick(15.5, 12)}
              />
              <Block
                key="b-hdr"
                x={v.pick(370, 154)}
                y={v.pick(104, 78)}
                w={v.pick(200, 86)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isBytes ? "focus" : "idle"}
                lift={isBytes}
                label={ko ? "2. 헤더 줄" : "2. Headers"}
                sub="name: val"
                mono
                size={v.pick(15.5, 12)}
              />
              <Block
                key="b-blank"
                x={v.pick(585, 246)}
                y={v.pick(104, 78)}
                w={v.pick(190, 82)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isBytes ? "teal" : "idle"}
                lift={isBytes}
                label={ko ? "3. 빈 줄" : "3. Empty"}
                sub="0D 0A"
                mono
                size={v.pick(15.5, 12)}
              />
              <Block
                key="b-body"
                x={v.pick(800, 338)}
                y={v.pick(104, 78)}
                w={v.pick(190, 82)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isReq ? "idle" : isRes || isSum ? "done" : "idle"}
                lift={isRes || isSum}
                label={ko ? "4. 본문" : "4. Body"}
                sub={isReq ? "0 B" : "12 B"}
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-msg"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  isReq
                    ? ko
                      ? "요청 한 통 (총 86바이트, 본문 없음)"
                      : "One request (86 bytes total, no body)"
                    : ko
                      ? "응답 한 통 (헤더 236바이트 + 본문 12바이트)"
                      : "One response (236 B headers + 12 B body)"
                }
                rows={rows}
              />

              <Pill
                key="pill-msg"
                x={v.pick(480, 200)}
                y={v.pick(444, 384)}
                text={
                  isBytes
                    ? v.narrow
                      ? ko
                        ? "바이트에서 CRLF(13, 10) 찾기"
                        : "Find CRLF (13, 10) in raw bytes"
                      : ko
                        ? "유니코드 글자가 아닌 US-ASCII 기반 바이트에서 CRLF(13, 10)를 찾는다"
                        : "Parse CRLF (13, 10) on US-ASCII-superset bytes, not decoded Unicode text"
                    : isSum
                      ? v.narrow
                        ? ko
                          ? "이유 문구 무시, 숫자 200 만 판정"
                          : "Ignore reason text, read code 200"
                        : ko
                          ? "단독 LF 는 허용(MAY), 이유 문구(OK)는 무시(SHOULD)하고 숫자 200 만 본다"
                          : "Lone LF MAY be accepted; ignore reason phrase (SHOULD) and read code 200"
                      : isReq
                        ? v.narrow
                          ? ko
                            ? "길이 없는 요청 -> 본문 0 B"
                            : "Request with no length -> 0 B body"
                          : ko
                            ? "RFC 9112 2.1절: 줄마다 CRLF 2바이트로 끝난다 (총 86바이트)"
                            : "RFC 9112 sec 2.1: every line ends with 2-byte CRLF (86 bytes total)"
                        : v.narrow
                          ? ko
                            ? "Content-Length: 12 -> 12 B 만 읽음"
                            : "Content-Length: 12 -> read 12 B"
                          : ko
                            ? "응답은 상태 줄 모양과 본문 길이 규칙만 요청과 다르다"
                            : "Responses differ from requests only in start line and default body rule"
                }
                tone={isBytes ? "teal" : isSum ? "done" : "active"}
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Header line syntax, space before colon -> 400, Set-Cookie, full table
        const isValid = s.step === "valid-header";
        const isSpace = s.step === "space-400";
        const isDup = s.step === "duplicate";
        const isTable = s.step === "full-table";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "이름" : "Name",
            value: ko ? "대소문자 무시 (etag == ETag)" : "Case-insensitive (etag == ETag)",
            tone: isValid ? "done" : undefined,
            mono: false,
          },
          {
            name: ko ? "공백" : "Space",
            value: isSpace
              ? "Host : localhost -> 400 Bad Request"
              : v.narrow
                ? ko
                  ? "콜론 앞 공백 -> 400, OWS 제거"
                  : "No space before colon -> 400"
                : ko
                  ? "콜론 앞 공백 금지 (MUST 400), 값 앞뒤 OWS 제거"
                  : "No space before colon (MUST 400); trim OWS",
            tone: isSpace ? "danger" : undefined,
            mono: isSpace,
          },
          {
            name: ko ? "중복" : "Repeat",
            value: v.narrow
              ? ko
                ? "목록은 쉼표 결합, Set-Cookie 예외"
                : "Comma-join lists; Set-Cookie kept"
              : ko
                ? "목록 헤더는 쉼표 결합, Set-Cookie 는 예외"
                : "Comma-join list headers; Set-Cookie kept separate",
            tone: isDup ? "focus" : undefined,
            mono: false,
          },
          {
            name: ko ? "처리" : "Parse",
            value: v.narrow
              ? ko
                ? "빈 줄까지 표 완성"
                : "Wait for empty line"
              : ko
                ? "빈 줄까지 표 완성 뒤 처리"
                : "Collect full table to empty line",
            tone: isTable ? "teal" : undefined,
            mono: false,
          },
        ];

        return (
          <>
            <Block
              key="b-line-ok"
              x={v.pick(265, 108)}
              y={v.pick(106, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isValid ? "done" : isDup ? "focus" : "idle"}
              lift={isValid || isDup}
              label={
                isDup
                  ? "Set-Cookie: a=1"
                  : isTable
                    ? ko
                      ? v.narrow
                        ? "헤더 표"
                        : "헤더 표 (이름 대소문자 무시)"
                      : v.narrow
                        ? "Header table"
                        : "Header table (case-insensitive)"
                    : "Host: localhost:8080"
              }
              sub={
                isDup
                  ? "Set-Cookie: b=2"
                  : isTable
                    ? ko
                      ? "이름 -> 값 목록"
                      : "name -> value list"
                    : ko
                      ? "정상 (OWS 제거)"
                      : "Valid (OWS trimmed)"
              }
              mono
              size={v.pick(15.5, 12)}
            />
            <Block
              key="b-line-bad"
              x={v.pick(695, 292)}
              y={v.pick(106, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isSpace ? "danger" : isTable ? "teal" : "idle"}
              lift={isSpace || isTable}
              label={
                isSpace
                  ? "Host : localhost"
                  : isDup
                    ? ko
                      ? "쉼표 합치기 금지"
                      : "Do NOT comma-join"
                    : isTable
                      ? ko
                        ? "빈 줄 뒤 처리 시작"
                        : "Act after empty line"
                      : "obs-fold (RFC 9112 5.2)"
              }
              sub={
                isSpace
                  ? "-> 400 Bad Request"
                  : isDup
                    ? "RFC 9110 sec 5.3"
                    : isTable
                      ? ko
                        ? "뒤 헤더에 인증/조건 가능"
                        : "Auth/cond may come late"
                      : ko
                        ? "생성 금지 (message/http 예외)"
                        : "Banned (except message/http)"
              }
              mono={isSpace}
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-hdr-rules"
              x={v.pick(480, 200)}
              y={v.pick(288, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko ? "RFC 9112 5절과 RFC 9110 5.3절 헤더 규칙" : "RFC 9112 sec 5 & RFC 9110 sec 5.3"
              }
              rows={rows}
            />

            <Pill
              key="pill-hdr"
              x={v.pick(480, 200)}
              y={v.pick(444, 384)}
              text={
                isSpace
                  ? v.narrow
                    ? ko
                      ? "콜론 앞 공백 -> nginx 400 거절"
                      : "Space before colon -> nginx 400"
                    : ko
                      ? "구현마다 빈칸 처리가 달라 보안 구멍이 생겼기 때문에 400 으로 엄격히 막는다"
                      : "Strict 400 prevents parser discrepancies that lead to security bugs"
                  : isDup
                    ? v.narrow
                      ? ko
                        ? "Set-Cookie 만 쉼표 결합 예외"
                        : "Set-Cookie never comma-joined"
                      : ko
                        ? "쉼표 목록 헤더만 중복 전송 가능, Set-Cookie 는 따로 보관한다"
                        : "Only comma-list headers may repeat; Set-Cookie stays as separate lines"
                    : isTable
                      ? v.narrow
                        ? ko
                          ? "헤더 끝까지 다 받고 처리 시작"
                          : "Wait for full header section"
                        : ko
                          ? "뒤 줄에 조건, 인증, 속이는 중복 헤더가 올 수 있어 끝까지 받고 처리한다"
                          : "Later lines may carry conditions, credentials or misleading duplicates"
                      : v.narrow
                        ? ko
                          ? 'field-name ":" OWS value OWS'
                          : 'field-name ":" OWS value OWS'
                        : ko
                          ? '헤더 문법: field-name ":" OWS field-value OWS (RFC 9112 5절)'
                          : 'Header syntax: field-name ":" OWS field-value OWS (RFC 9112 sec 5)'
              }
              tone={isSpace ? "danger" : isDup ? "focus" : isTable ? "teal" : "done"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
