"use client";

// 지속 연결, 파이프라이닝, 쿠키 장면 (NET-009).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type PersistState } from "./frames";

export default scene(
  {
    ko: "지속 연결, 파이프라이닝과 상태 없음, 쿠키",
    en: "Persistent connections, pipelining and cookies",
  },
  { scenarios, describe },
  (s: PersistState, v, ko) => {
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
        <Lineup
          items={[
            {
              id: "r1",
              label: isPipe ? (ko ? "응답 1 (느림)" : "Reply 1 (slow)") : "Req 1 -> 200 OK",
              sub: isPipe ? (ko ? "300ms 지연" : "300ms stall") : "keep-alive",
              tone: isKeep ? "done" : isPipe ? "danger" : "idle",
              lift: isKeep || isPipe,
            },
            {
              id: "r2",
              label: isClose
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
                      : "Req 2 (same TCP)",
              sub: isClose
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
                      : "No handshake",
              tone: isClose ? "danger" : isDrain ? "teal" : isPipe ? "focus" : "done",
              lift: isClose || isDrain || isPipe,
            },
            {
              id: "r3",
              label: isClose
                ? ko
                  ? "TCP 닫힘"
                  : "TCP closed"
                : isPipe
                  ? ko
                    ? "응답 3 (대기)"
                    : "Reply 3 (wait)"
                  : ko
                    ? "TIME-WAIT 감소"
                    : "Less TIME-WAIT",
              sub: isClose ? "FIN" : isPipe ? "HTTP/2 solves" : "RFC 9112 9.3",
              tone: isClose ? "danger" : isPipe ? "focus" : "idle",
              lift: isClose || isPipe,
            },
          ]}
          cards={[
            {
              id: "persist",
              title: ko
                ? "한 TCP 연결에서 여러 요청 주고받기"
                : "Sharing one TCP connection across requests",
              rows,
            },
          ]}
          verdict={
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
        />
      );
    }

    // Scenario 1: Statelessness, Set-Cookie / Cookie, connection reuse
    const isStateless = s.step === "stateless";
    const isCookie = s.step === "cookies";
    const isNew = s.step === "connect-each";
    const isShare = s.step === "keep-pool";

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
        name: ko ? "매번 연결" : "New each",
        value: v.narrow
          ? ko
            ? "매번 새 연결 -> 핸드셰이크 반복"
            : "New conn per call -> handshake"
          : ko
            ? "요청마다 새 클라이언트 -> 보관한 연결 없음, 매번 연결"
            : "New client per request -> no kept conn, connects again",
        tone: isNew ? "danger" : undefined,
        mono: false,
      },
      {
        name: ko ? "연결 보관" : "Keep pool",
        value: v.narrow
          ? ko
            ? "연결 보관 -> 다음 요청이 재사용"
            : "Keep conns -> next call reuses"
          : ko
            ? "다 읽은 연결 보관 -> 같은 서버 요청이 재사용"
            : "Keep drained conns -> same-server calls reuse",
        tone: isShare ? "done" : undefined,
        mono: false,
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "cli",
            kind: "pc",
            label: isNew || isShare ? (ko ? "클라이언트" : "Client") : ko ? "브라우저" : "Browser",
            tone: isNew ? "danger" : isShare ? "done" : "active",
          },
          {
            id: "state-mid",
            label: isStateless
              ? "RFC 9110 sec 3.3"
              : isCookie
                ? "Cookie: sid=a7f"
                : isNew
                  ? ko
                    ? "매 요청 새 연결"
                    : "New conn per call"
                  : ko
                    ? "연결 풀 재사용"
                    : "Pooled TCP reuse",
            sub: isStateless
              ? ko
                ? "요청마다 독립 해석"
                : "Independent requests"
              : isCookie
                ? "RFC 6265"
                : isNew
                  ? ko
                    ? "핸드셰이크부터 다시"
                    : "Handshake each time"
                  : ko
                    ? "보관한 연결 다시 씀"
                    : "Kept conn reused",
            tone: isNew ? "danger" : isShare ? "done" : isCookie ? "teal" : "focus",
            lift: true,
            mono: isCookie,
            share: 3,
          },
          { id: "srv", kind: "server", label: ko ? "웹 서버" : "Server", tone: "teal" },
        ]}
        roads={[
          {
            from: "cli",
            to: "srv",
            tone: isNew ? "danger" : isShare ? "done" : isCookie ? "teal" : "focus",
            active: true,
            broken: isNew,
          },
        ]}
        cards={[
          {
            id: "state",
            title: ko ? "상태 없는 HTTP, 쿠키와 연결 재사용" : "Stateless HTTP, cookies and reuse",
            rows,
          },
        ]}
        verdict={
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
                  ? "요청마다 새로 연결하면 핸드셰이크 반복"
                  : "New conn per request repeats handshake"
                : ko
                  ? "따로 실행한 curl 두 번은 연결을 다시 쓰지 못해 TCP 연결을 두 번 연다"
                  : "Two separate curl runs cannot reuse a connection, so TCP connects twice"
              : isShare
                ? v.narrow
                  ? ko
                    ? "연결을 보관해 다시 쓴다"
                    : "Keep connections and reuse them"
                  : ko
                    ? "curl 한 번 실행에 주소 둘을 주면 연결 하나를 다시 써 핸드셰이크가 한 번뿐이다"
                    : "One curl run with two URLs reuses one connection, so the handshake happens once"
                : v.narrow
                  ? ko
                    ? "같은 TCP 여도 같은 사용자라 가정 금지"
                    : "Same socket does not mean same user"
                  : ko
                    ? "보안 처리된 전용 연결이 아니면 같은 TCP 의 두 요청을 같은 클라이언트로 가정하면 안 된다"
                    : "Unless secured for one client, never assume two requests on one socket share identity"
        }
        tone={isNew ? "danger" : isShare ? "done" : isCookie ? "teal" : "focus"}
      />
    );
  },
);
