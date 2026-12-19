"use client";

// 지속 연결, 파이프라이닝, 쿠키 장면 (NET-009).
import {
  Block,
  Card,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type PersistState } from "./frames";

export function HttpPersistentConnectionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "지속 연결, 파이프라이닝과 상태 없음, 쿠키"
          : "Persistent connections, pipelining and cookies"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: PersistState, v) => {
        if (s.mode === "reuse") {
          const isKeep = s.step === "keep-alive";
          const isClose = s.step === "close-v10";
          const isDrain = s.step === "drain-body";
          const isPipe = s.step === "pipelining";

          const rows: readonly CardRow[] = [
            {
              name: "HTTP/1.1",
              value: v.narrow
                ? ko
                  ? "기본 지속 연결 (200 keep-alive)"
                  : "Persistent default (keep-alive)"
                : ko
                  ? "기본 지속 연결 (Req 1 -> 200 keep-alive)"
                  : "Persistent by default (Req 1 -> 200 keep-alive)",
              tone: isKeep ? "done" : undefined,
              mono: false,
            },
            {
              name: "close / 1.0",
              value: v.narrow
                ? ko
                  ? "close -> 닫음 / 1.0 은 keep-alive"
                  : "close -> end / 1.0 needs keep"
                : ko
                  ? "Connection: close -> 닫음 / 1.0 은 keep-alive 필수"
                  : "Connection: close -> close / 1.0 needs keep-alive",
              tone: isClose ? "danger" : undefined,
              mono: !ko,
            },
            {
              name: ko ? "재사용 조건" : "Reuse rule",
              value: v.narrow
                ? ko
                  ? "명시 길이 + 본문 끝까지 읽기"
                  : "Explicit end + drain full body"
                : ko
                  ? "명시 길이(규칙 8 불가) + 양쪽 본문 끝까지 읽기"
                  : "Explicit framing (no rule 8) + drain full body",
              tone: isDrain ? "teal" : undefined,
              mono: !ko,
            },
            {
              name: ko ? "파이프라이닝" : "Pipelining",
              value: v.narrow
                ? ko
                  ? "응답 순서 강제 -> 앞 응답이 막음"
                  : "Ordered replies -> #1 blocks #2"
                : ko
                  ? "응답은 요청 순서대로(MUST) -> 앞 응답이 뒤를 막음"
                  : "Replies MUST keep order -> slow #1 blocks #2, #3",
              tone: isPipe ? "focus" : undefined,
              mono: !ko,
            },
          ];

          return (
            <>
              <Block
                key="b-r1"
                x={v.pick(205, 74)}
                y={v.pick(104, 78)}
                w={v.pick(250, 110)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isKeep ? "done" : isPipe ? "danger" : "idle"}
                lift={isKeep || isPipe}
                label={isPipe ? (ko ? "응답 1 (느림)" : "Reply 1 (slow)") : "Req 1 -> 200 OK"}
                sub={isPipe ? (ko ? "300ms 지연" : "300ms stall") : "keep-alive"}
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-r2"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(250, 114)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isClose ? "danger" : isDrain ? "teal" : isPipe ? "focus" : "done"}
                lift={isClose || isDrain || isPipe}
                label={
                  isClose
                    ? "Req 2 -> 301"
                    : isDrain
                      ? ko
                        ? "본문 12/12 읽음"
                        : "Read 12/12 B"
                      : isPipe
                        ? ko
                          ? "응답 2 (대기)"
                          : "Reply 2 (wait)"
                        : v.narrow
                          ? "Req 2 (same)"
                          : "Req 2 (same TCP)"
                }
                sub={
                  isClose
                    ? v.narrow
                      ? "Conn: close"
                      : "Connection: close"
                    : isDrain
                      ? ko
                        ? "다음 요청 준비"
                        : "Ready for next"
                      : isPipe
                        ? ko
                          ? "순서 강제(HOL)"
                          : "HOL blocked"
                        : ko
                          ? "핸드셰이크 생략"
                          : "No handshake"
                }
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-r3"
                x={v.pick(755, 326)}
                y={v.pick(104, 78)}
                w={v.pick(250, 110)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isClose ? "danger" : isPipe ? "focus" : "idle"}
                lift={isClose || isPipe}
                label={
                  isClose
                    ? ko
                      ? "TCP 닫힘"
                      : "TCP closed"
                    : isPipe
                      ? ko
                        ? "응답 3 (대기)"
                        : "Reply 3 (wait)"
                      : ko
                        ? "TIME-WAIT 감소"
                        : "Less TIME-WAIT"
                }
                sub={isClose ? "FIN" : isPipe ? "HTTP/2 solves" : "RFC 9112 9.3"}
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-persist"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko
                    ? "한 TCP 연결에서 여러 요청 주고받기"
                    : "Sharing one TCP connection across requests"
                }
                rows={rows}
              />

              <Pill
                key="pill-persist"
                x={v.pick(480, 200)}
                y={v.pick(444, 384)}
                text={
                  isClose
                    ? v.narrow
                      ? ko
                        ? "close 면 닫고, 1.0 은 keep-alive 필요"
                        : "close shuts down; 1.0 needs keep-alive"
                      : ko
                        ? "최근 메시지에 Connection: close 가 있으면 닫고, HTTP/1.0 은 keep-alive 가 있어야 이어 간다"
                        : "Connection: close shuts down after reply; HTTP/1.0 persists only with keep-alive"
                    : isDrain
                      ? v.narrow
                        ? ko
                          ? "남은 바이트가 있으면 다음 메시지 오염"
                          : "Unread bytes corrupt the next message"
                        : ko
                          ? "클라이언트와 서버 모두 본문을 끝까지 읽어야 다음 요청 경계가 어긋나지 않는다"
                          : "Both sides must consume each full body so leftover bytes never corrupt the next message"
                      : isPipe
                        ? v.narrow
                          ? ko
                            ? "순서 대기 -> HTTP/2 스트림으로 해결"
                            : "HOL wait -> solved by HTTP/2 streams"
                          : ko
                            ? "파이프라이닝은 응답 순서가 고정돼 앞 요청 지연이 뒤를 막고, HTTP/2 가 다중 스트림으로 푼다"
                            : "Ordered pipelining stalls behind slow replies; HTTP/2 fixes this with multiplexed streams"
                        : v.narrow
                          ? ko
                            ? "지속 연결로 3-way 핸드셰이크 절약"
                            : "Persistent TCP saves handshakes"
                          : ko
                            ? "지속 연결은 매번 TCP 핸드셰이크와 TIME-WAIT 를 만들지 않아 지연과 포트 소모를 줄인다"
                            : "Persistent connections avoid repeated TCP handshakes and TIME-WAIT buildup"
                }
                tone={isClose ? "danger" : isDrain ? "teal" : isPipe ? "focus" : "done"}
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Statelessness, Set-Cookie / Cookie, Java HttpClient pool
        const isStateless = s.step === "stateless";
        const isCookie = s.step === "cookies";
        const isNew = s.step === "java-new-each";
        const isShare = s.step === "java-share";

        const cli: Point = v.pick({ x: 165, y: 110 }, { x: 68, y: 78 });
        const srv: Point = v.pick({ x: 795, y: 110 }, { x: 332, y: 78 });
        const dsz = v.pick(62, 40);
        const off = v.pick(46, 28);

        const rows: readonly CardRow[] = [
          {
            name: ko ? "상태 없음" : "Stateless",
            value: v.narrow
              ? ko
                ? "요청 단독 해석 (연결=사용자 X)"
                : "Self-contained (socket != user)"
              : ko
                ? "각 요청은 단독으로 해석 (연결=사용자 가정 금지)"
                : "Each request is self-contained (socket != user)",
            tone: isStateless ? "focus" : undefined,
            mono: false,
          },
          {
            name: ko ? "쿠키" : "Cookies",
            value: v.narrow
              ? "Set-Cookie -> Cookie: sid=a7f"
              : "Res: Set-Cookie: sid=a7f -> Req: Cookie: sid=a7f",
            tone: isCookie ? "teal" : undefined,
          },
          {
            name: ko ? "매번 생성" : "New each",
            value: v.narrow
              ? ko
                ? "매번 생성 -> 풀 버림, 재사용 불가"
                : "New per call -> drops pool"
              : ko
                ? "newHttpClient() 매번 호출 -> 풀 버림, 재사용 불가"
                : "newHttpClient() per call -> discards pool, no reuse",
            tone: isNew ? "danger" : undefined,
            mono: false,
          },
          {
            name: ko ? "하나 공유" : "Share one",
            value: v.narrow
              ? ko
                ? "HttpClient 1개 공유 -> 풀 재사용"
                : "Share 1 client -> reuses pool"
              : ko
                ? "불변 HttpClient 1개 공유 -> 연결 풀 재사용"
                : "Share 1 immutable HttpClient -> reuses pooled TCP",
            tone: isShare ? "done" : undefined,
            mono: false,
          },
        ];

        return (
          <>
            <Wire
              key="w-state"
              from={{ x: cli.x + off, y: cli.y }}
              to={{ x: srv.x - off, y: srv.y }}
              tone={isNew ? "danger" : isShare ? "done" : isCookie ? "teal" : "focus"}
              active
              arrow
              broken={isNew}
            />

            <Device
              key="dev-cli"
              kind="pc"
              x={cli.x}
              y={cli.y}
              size={dsz}
              label={isNew || isShare ? "Java App" : ko ? "브라우저" : "Browser"}
              labelSize={v.pick(15.5, 12)}
              tone={isNew ? "danger" : isShare ? "done" : "active"}
            />
            <Device
              key="dev-srv"
              kind="server"
              x={srv.x}
              y={srv.y}
              size={dsz}
              label={ko ? "웹 서버" : "Server"}
              labelSize={v.pick(15.5, 12)}
              tone="teal"
            />

            <Block
              key="b-state-mid"
              x={v.pick(480, 200)}
              y={v.pick(110, 78)}
              w={v.pick(290, 152)}
              h={v.pick(60, 48)}
              depth={v.pick(8, 5)}
              tone={isNew ? "danger" : isShare ? "done" : isCookie ? "teal" : "focus"}
              lift
              label={
                isStateless
                  ? "RFC 9110 sec 3.3"
                  : isCookie
                    ? "Cookie: sid=a7f"
                    : isNew
                      ? ko
                        ? "매 요청 새 풀!"
                        : "New pool / call!"
                      : ko
                        ? "연결 풀 재사용"
                        : "Pooled TCP reuse"
              }
              sub={
                isStateless
                  ? ko
                    ? "요청마다 독립 해석"
                    : "Independent requests"
                  : isCookie
                    ? "RFC 6265"
                    : isNew
                      ? ko
                        ? "TCP 매번 새로 열림"
                        : "New TCP each time"
                      : "1 shared HttpClient"
              }
              mono={isCookie}
              size={v.pick(15, 12)}
            />

            <Card
              key="card-state"
              x={v.pick(480, 200)}
              y={v.pick(294, 236)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko ? "상태 없는 HTTP, 쿠키와 자바 연결 풀" : "Stateless HTTP, cookies and Java pool"
              }
              rows={rows}
            />

            <Pill
              key="pill-state"
              x={v.pick(480, 200)}
              y={v.pick(448, 386)}
              text={
                isCookie
                  ? v.narrow
                    ? ko
                      ? "로그인 상태는 Cookie 로 매번 실어 보냄"
                      : "Cookies carry login state each request"
                    : ko
                      ? "서버가 Set-Cookie 로 내려 준 값을 클라이언트가 다음 요청마다 Cookie 헤더로 돌려보낸다"
                      : "Server sets Set-Cookie and the browser echoes it in Cookie on every later request"
                  : isNew
                    ? v.narrow
                      ? ko
                        ? "요청마다 HttpClient 생성은 안티패턴"
                        : "New HttpClient per request breaks pool"
                      : ko
                        ? "자바 문서는 작업마다 새 HttpClient 를 만들면 연결을 다시 쓰지 못한다고 경고한다"
                        : "Java docs warn that creating a new HttpClient per operation prevents connection reuse"
                    : isShare
                      ? v.narrow
                        ? ko
                          ? "HttpClient 1개 만들어 공유가 정답"
                          : "Create one HttpClient and share it"
                        : ko
                          ? "HttpClient 는 불변 객체이므로 애플리케이션에서 하나 만들어 함께 쓰는 것이 맞다"
                          : "HttpClient is immutable and thread-safe; build one and share it across requests"
                      : v.narrow
                        ? ko
                          ? "같은 TCP 여도 같은 사용자라 가정 금지"
                          : "Same socket does not mean same user"
                        : ko
                          ? "보안 처리된 전용 연결이 아니면 같은 TCP 의 두 요청을 같은 클라이언트로 가정하면 안 된다"
                          : "Unless secured for one client, never assume two requests on one socket share identity"
              }
              tone={isNew ? "danger" : isShare ? "done" : isCookie ? "teal" : "focus"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
