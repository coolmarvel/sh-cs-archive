"use client";

// 본문의 끝: Content-Length 와 chunked 장면 (NET-009).
import { Block, Card, Pill, ScenePlayer, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type BodyState } from "./frames";

export function HttpBodyLengthScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "RFC 9112 6.3절 본문 길이 규칙과 HEAD 함정"
          : "RFC 9112 sec 6.3 body length rules and HEAD trap"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: BodyState, v) => {
        if (s.mode === "framing") {
          const isStream = s.step === "tcp-stream";
          const isCl = s.step === "rule-6-cl";
          const isChk = s.step === "rule-4-chunk";
          const isEnd = s.step === "chunk-end";
          const isSmug = s.step === "smuggling";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "규칙 6" : "Rule 6",
              value: "Content-Length: 12 (dec) -> 12 B -> keep",
              tone: isCl ? "done" : undefined,
            },
            {
              name: ko ? "규칙 4" : "Rule 4",
              value: "chunked (hex): c(12) + d(13) + 0 CRLF",
              tone: isChk || isEnd ? "active" : undefined,
            },
            {
              name: ko ? "규칙 3" : "Rule 3",
              value: v.narrow
                ? ko
                  ? "TE + CL 동시 금지 -> 밀반입 위험"
                  : "TE + CL banned -> smuggling risk"
                : ko
                  ? "TE + CL 동시 금지 (MUST NOT) -> 밀반입 위험"
                  : "Both TE + CL forbidden -> request smuggling",
              tone: isSmug ? "danger" : undefined,
              mono: false,
            },
            {
              name: ko ? "규칙 8" : "Rule 8",
              value: v.narrow
                ? ko
                  ? "표시 없는 응답 = 닫힐 때까지"
                  : "No length = until close (no reuse)"
                : ko
                  ? "표시 없는 응답 = 닫힐 때까지 (재사용 불가)"
                  : "No length on reply = until close (no reuse)",
              tone: isStream ? "focus" : undefined,
              mono: false,
            },
          ];

          return (
            <>
              <Block
                key="b-seg-1"
                x={v.pick(205, 74)}
                y={v.pick(104, 78)}
                w={v.pick(250, 112)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isCl ? "done" : isChk || isEnd ? "active" : isSmug ? "danger" : "idle"}
                lift={isCl || isChk}
                label={isCl ? "CL: 12" : isSmug ? "TE: chunked" : "c (0x0c = 12)"}
                sub={
                  isCl
                    ? "hello, http\\n"
                    : isSmug
                      ? ko
                        ? "프록시 기준"
                        : "Proxy reads TE"
                      : "12 B + CRLF"
                }
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-seg-2"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(250, 112)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isChk ? "active" : isSmug ? "danger" : isCl ? "done" : "idle"}
                lift={isChk || isSmug}
                label={
                  isCl
                    ? ko
                      ? "97바이트 끝"
                      : "End at byte 97"
                    : isSmug
                      ? "CL: 44"
                      : "d (0x0d = 13)"
                }
                sub={
                  isCl
                    ? ko
                      ? "다음 응답 자리"
                      : "Next reply slot"
                    : isSmug
                      ? ko
                        ? "백엔드 기준"
                        : v.narrow
                          ? "Back reads CL"
                          : "Backend reads CL"
                      : "13 B + CRLF"
                }
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-seg-3"
                x={v.pick(755, 326)}
                y={v.pick(104, 78)}
                w={v.pick(250, 112)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isEnd ? "teal" : isSmug ? "danger" : "idle"}
                lift={isEnd || isSmug}
                label={
                  isSmug ? (ko ? "경계 어긋남!" : "Desync!") : isEnd ? "0 CRLF CRLF" : "gzip: 20c"
                }
                sub={
                  isSmug
                    ? "RFC 9112 11.2"
                    : isEnd
                      ? ko
                        ? "총 25 B 완료"
                        : "25 B total"
                      : "0x20c = 524 B"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-body-rules"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko
                    ? "본문 길이 핵심 규칙 (위에서 처음 맞는 규칙 적용)"
                    : "Key body length rules (first match wins)"
                }
                rows={rows}
              />

              <Pill
                key="pill-body"
                x={v.pick(480, 200)}
                y={v.pick(444, 384)}
                text={
                  isCl
                    ? v.narrow
                      ? ko
                        ? "Content-Length 는 십진수 바이트"
                        : "Content-Length is decimal bytes"
                      : ko
                        ? "크기를 미리 알 때 십진수 Content-Length 로 정확한 끝을 표시해 연결을 이어 쓴다"
                        : "Decimal Content-Length marks the exact end when size is known in advance"
                    : isChk
                      ? v.narrow
                        ? ko
                          ? "chunked 크기 줄은 16진수(c=12, 1a=26)"
                          : "chunked sizes are hex (c=12, 1a=26)"
                        : ko
                          ? "chunked 는 16진수 크기 줄 + CRLF + 데이터 + CRLF 를 되풀이한다"
                          : "chunked repeats hex size line + CRLF + data bytes + CRLF"
                      : isEnd
                        ? v.narrow
                          ? ko
                            ? "Content-Encoding(표현) vs TE(전송)"
                            : "Content-Encoding vs Transfer-Encoding"
                          : ko
                            ? "Content-Encoding(gzip)은 표현 성질이고, Transfer-Encoding(chunked)은 메시지 전송 방식이다"
                            : "Content-Encoding (gzip) describes the content; Transfer-Encoding (chunked) frames the message"
                        : isSmug
                          ? v.narrow
                            ? ko
                              ? "TE + CL 충돌 -> 요청 밀반입 위험"
                              : "TE + CL conflict -> request smuggling"
                            : ko
                              ? "앞단 프록시와 뒷단 서버가 요청 끝을 다르게 읽으면 숨긴 요청이 처리된다"
                              : "If a proxy and backend disagree on request boundaries, a hidden request runs"
                          : v.narrow
                            ? ko
                              ? "TCP 에는 메시지 경계가 없다"
                              : "TCP carries no message boundaries"
                            : ko
                              ? "연결 하나에 메시지를 여러 통 실으려면 메시지 안에 본문의 끝이 적혀야 한다"
                              : "To send many messages on one TCP stream, each message must frame its body"
                }
                tone={
                  isCl ? "done" : isChk ? "active" : isEnd ? "teal" : isSmug ? "danger" : "focus"
                }
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Rule 1 trap (HEAD with Content-Length: 12 followed by 304)
        const isReq = s.step === "pipe-req";
        const isBytes = s.step === "head-bytes";
        const isTrap = s.step === "head-trap";
        const isRule1 = s.step === "rule-1-win";
        const is304 = s.step === "resp-304";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "요청 1" : "Req 1",
            value: v.narrow
              ? "HEAD -> 200 OK, CL: 12"
              : "HEAD /hello.txt -> 200 OK, Content-Length: 12",
            tone: isReq || isBytes ? "active" : undefined,
          },
          {
            name: ko ? "함정" : "Trap",
            value: v.narrow
              ? ko
                ? '12 B 읽으면 "HTTP/1.1 304" 먹힘!'
                : '12 B eats "HTTP/1.1 304"!'
              : ko
                ? '12 B 더 읽으면 "HTTP/1.1 304" 를 본문으로 삼킴!'
                : 'Reading 12 B swallows "HTTP/1.1 304" as body!',
            tone: isTrap ? "danger" : undefined,
            mono: !ko,
          },
          {
            name: ko ? "규칙 1" : "Rule 1",
            value: v.narrow
              ? ko
                ? "HEAD, 1xx, 204, 304 -> 본문 0 B"
                : "HEAD, 1xx, 204, 304 -> 0 B"
              : ko
                ? "HEAD, 1xx, 204, 304 는 헤더 무시하고 본문 0 B"
                : "HEAD, 1xx, 204, 304 ALWAYS have 0-byte body",
            tone: isRule1 ? "done" : undefined,
            mono: !ko,
          },
          {
            name: ko ? "요청 2" : "Req 2",
            value: v.narrow
              ? "GET (ETag) -> 304 (0 B)"
              : "GET (If-None-Match) -> 304 Not Modified (0 B)",
            tone: is304 ? "teal" : undefined,
          },
        ];

        return (
          <>
            <Block
              key="b-r1-head"
              x={v.pick(220, 82)}
              y={v.pick(104, 78)}
              w={v.pick(280, 128)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isRule1 ? "done" : isBytes || isReq ? "active" : "idle"}
              lift={isBytes || isRule1}
              label="200 OK (HEAD)"
              sub="CL: 12 / body 0 B"
              mono
              size={v.pick(15, 12)}
            />
            <Block
              key="b-r1-gap"
              x={v.pick(480, 200)}
              y={v.pick(104, 78)}
              w={v.pick(180, 84)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isTrap ? "danger" : isRule1 ? "done" : "focus"}
              lift={isTrap || isRule1}
              label={ko ? "빈 줄 (57)" : "Empty (57)"}
              sub={isTrap ? (ko ? "12 B 침범!" : "Overrun!") : ko ? "여기서 끝" : "Stops here"}
              mono
              size={v.pick(15, 12)}
            />
            <Block
              key="b-r2-304"
              x={v.pick(740, 318)}
              y={v.pick(104, 78)}
              w={v.pick(280, 128)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isTrap ? "danger" : is304 ? "teal" : "idle"}
              lift={isTrap || is304}
              label="HTTP/1.1 304"
              sub={
                isTrap
                  ? ko
                    ? "앞 12 B 먹힘"
                    : "12 B eaten!"
                  : ko
                    ? "응답 2 시작 (59)"
                    : "Reply 2 at 59"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-head-trap"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko
                  ? "같은 TCP 연결의 HEAD + 조건부 GET 파싱"
                  : "Parsing HEAD + conditional GET on one TCP"
              }
              rows={rows}
            />

            <Pill
              key="pill-head"
              x={v.pick(480, 200)}
              y={v.pick(444, 384)}
              text={
                isTrap
                  ? v.narrow
                    ? ko
                      ? "12 B 읽으면 304 상태 줄이 잘린다"
                      : "Reading 12 B eats the 304 status line"
                    : ko
                      ? "Content-Length: 12 를 믿으면 둘째 응답 HTTP/1.1 304 가 본문으로 먹혀 파싱이 망가진다"
                      : "Trusting Content-Length: 12 swallows HTTP/1.1 304 and leaves Not Modified broken"
                  : isRule1
                    ? v.narrow
                      ? ko
                        ? "규칙 1 최우선: HEAD, 1xx, 204, 304"
                        : "Rule 1 first: HEAD, 1xx, 204, 304"
                      : ko
                        ? "HEAD 응답의 Content-Length 는 GET 이었다면 보냈을 크기일 뿐, 실제 본문은 0바이트다"
                        : "HEAD carries GET's Content-Length as metadata only; the actual body is 0 bytes"
                    : is304
                      ? v.narrow
                        ? ko
                          ? "클라이언트는 요청 순서를 기억해야 함"
                          : "Client must track request order"
                        : ko
                          ? "클라이언트는 각 응답이 어느 요청의 답인지 기억해야 규칙 1 을 정확히 적용한다"
                          : "Clients must remember which request each reply answers to apply rule 1"
                      : isReq
                        ? v.narrow
                          ? ko
                            ? "한 TCP 연결로 HEAD 뒤 GET 전송"
                            : "HEAD then conditional GET on 1 TCP"
                          : ko
                            ? "클라이언트가 한 TCP 연결로 HEAD 요청과 조건부 GET 요청을 이어서 보냈다"
                            : "The client sends HEAD followed by a conditional GET on one TCP socket"
                        : v.narrow
                          ? ko
                            ? "오프셋 59 부터 둘째 응답 304 시작"
                            : "Byte 59 starts second reply (304)"
                          : ko
                            ? "빈 줄(오프셋 57) 뒤 2바이트 다음인 오프셋 59 가 곧바로 둘째 응답의 상태 줄이다"
                            : "Right after the empty line at offset 57, offset 59 begins response 2"
              }
              tone={isTrap ? "danger" : isRule1 ? "done" : is304 ? "teal" : "active"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
