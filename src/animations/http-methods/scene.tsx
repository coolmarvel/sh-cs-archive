"use client";

// HTTP 메서드: 안전함과 멱등성 장면 (NET-009).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type MethodState } from "./frames";

export default scene(
  {
    ko: "HTTP 메서드의 안전함, 멱등성과 재전송 기준",
    en: "HTTP method safety, idempotency and retries",
  },
  { scenarios, describe },
  (s: MethodState, v, ko) => {
    if (s.mode === "props") {
      const isSafe = s.step === "safe";
      const isIdem = s.step === "idempotent";
      const isNon = s.step === "non-idempotent";
      const is405 = s.step === "case-405";

      const rows: readonly CardRow[] = [
        {
          name: ko ? "안전+멱등" : "Safe+Idem",
          value: "GET, HEAD, OPTIONS, TRACE",
          tone: isSafe ? "done" : undefined,
        },
        {
          name: ko ? "멱등만" : "Idem only",
          value: ko ? "PUT, DELETE (A 를 150 으로 정하기)" : "PUT, DELETE (like setting A = 150)",
          tone: isIdem ? "active" : undefined,
          mono: !ko,
        },
        {
          name: ko ? "둘 다 X" : "Neither",
          value: ko ? "POST, PATCH (목록에 150 덧붙이기)" : "POST, PATCH (like appending 150)",
          tone: isNon ? "danger" : undefined,
          mono: !ko,
        },
        {
          name: ko ? "오류 답" : "Errors",
          value: ko
            ? "get -> 400 / 미지원 501 / 금지 405 + Allow"
            : "get -> 400 / unknown 501 / 405 + Allow",
          tone: is405 ? "focus" : undefined,
          mono: !ko,
        },
      ];

      return (
        <Lineup
          items={[
            {
              id: "m-safe",
              label: "GET / HEAD",
              sub: ko ? "안전 + 멱등" : "Safe + Idem",
              tone: isSafe ? "done" : "idle",
              lift: isSafe,
            },
            {
              id: "m-idem",
              label: "PUT / DELETE",
              sub: ko ? "상태 변경, 멱등" : "Idempotent",
              tone: isIdem ? "active" : "idle",
              lift: isIdem,
            },
            {
              id: "m-non",
              label: is405 ? "get -> 400" : "POST / PATCH",
              sub: is405 ? "405 + Allow" : ko ? "비멱등" : "Not idempotent",
              tone: isNon ? "danger" : is405 ? "focus" : "idle",
              lift: isNon || is405,
            },
          ]}
          cards={[
            {
              id: "methods",
              title: ko ? "RFC 9110 9절 메서드 성질 비교" : "RFC 9110 sec 9 method properties",
              rows,
            },
          ]}
          verdict={
            isSafe
              ? v.narrow
                ? ko
                  ? "검색 로봇도 안심하고 호출 가능"
                  : "Crawlers may call safe methods"
                : ko
                  ? "GET 주소로 삭제 기능을 만들면 검색 로봇이 링크를 따라가다 지워 버린다"
                  : "Never wire delete actions to GET; crawlers and prefetchers follow links freely"
              : isIdem
                ? v.narrow
                  ? ko
                    ? "두 번째 DELETE 가 404 여도 멱등"
                    : "2nd DELETE getting 404 is still idem"
                  : ko
                    ? "응답 코드가 200 -> 404 로 달라도 서버 최종 상태가 같으면 멱등이다"
                    : "Responses may differ (200 then 404); idempotency is about server state"
                : isNon
                  ? v.narrow
                    ? ko
                      ? "두 번 보내면 주문 2건 생성 위험"
                      : "Repeating POST risks 2 orders"
                    : ko
                      ? "POST 와 PATCH(RFC 5789)는 여러 번 보내면 의도한 효과가 누적된다"
                      : "POST and PATCH (RFC 5789) accumulate effects when sent more than once"
                  : v.narrow
                    ? ko
                      ? "범용 서버는 GET, HEAD 필수 지원"
                      : "General servers MUST support GET, HEAD"
                    : ko
                      ? "범용 서버는 GET 과 HEAD 가 필수며, 405 응답에는 Allow 헤더를 반드시 넣는다(MUST)"
                      : "Servers MUST support GET and HEAD, and MUST include Allow in every 405"
          }
          tone={isSafe ? "done" : isIdem ? "active" : isNon ? "danger" : "focus"}
        />
      );
    }

    // Scenario 1: Dropped connection auto-retry PUT vs POST
    const isPutDrop = s.step === "put-drop";
    const isPutRetry = s.step === "put-retry";
    const isPostDrop = s.step === "post-drop";
    const isPostStop = s.step === "post-stop";
    const isPut = isPutDrop || isPutRetry;

    const rows: readonly CardRow[] = [
      {
        name: ko ? "요청" : "Request",
        value: isPut ? 'PUT /users/7 {"age":20}' : 'POST /orders {"item":"book"}',
        tone: isPutDrop || isPostDrop ? "focus" : undefined,
      },
      {
        name: ko ? "연결" : "TCP",
        value:
          isPutDrop || isPostDrop
            ? ko
              ? "응답 전에 끊김 (처리 여부 불명)"
              : "Dropped before response (unknown)"
            : isPutRetry
              ? ko
                ? "새 연결에서 자동 재전송 허용"
                : "Auto-resend on new connection OK"
              : ko
                ? "자동 재전송 금지 (SHOULD NOT)"
                : "Do NOT auto-retry (SHOULD NOT)",
        tone: isPutRetry ? "done" : isPostStop ? "danger" : "focus",
        mono: !ko,
      },
      {
        name: ko ? "서버 상태" : "Server",
        value: isPut
          ? ko
            ? "user[7].age = 20 (1번 == 2번)"
            : "user[7].age = 20 (once == twice)"
          : ko
            ? "재전송 시 주문 2건 생성 위험!"
            : "Retry risks 2 duplicate orders!",
        tone: isPutRetry ? "done" : isPostStop ? "danger" : undefined,
        mono: !ko,
      },
    ];

    return (
      <Lineup
        items={[
          { id: "cli", kind: "pc", label: ko ? "클라이언트" : "Client", tone: "active" },
          {
            id: "flight",
            label: isPutDrop
              ? "PUT -> TCP drop"
              : isPutRetry
                ? ko
                  ? "PUT 재전송 OK"
                  : "Retry PUT OK"
                : isPostDrop
                  ? "POST -> TCP drop"
                  : ko
                    ? "POST 재전송 금지"
                    : "Stop POST retry",
            sub: isPut ? "idempotent" : "non-idempotent",
            tone: isPutRetry ? "done" : isPostStop ? "danger" : "focus",
            lift: true,
            share: 3,
          },
          {
            id: "srv",
            kind: "server",
            label: ko ? "서버" : "Server",
            tone: isPutRetry ? "done" : isPostStop ? "danger" : "teal",
            lift: isPutRetry || isPostStop,
          },
        ]}
        roads={[
          {
            from: "cli",
            to: "srv",
            tone: isPutRetry ? "done" : isPostStop ? "danger" : "focus",
            active: true,
            arrow: isPutRetry,
            broken: isPutDrop || isPostDrop || isPostStop,
          },
        ]}
        cards={[
          {
            id: "retry",
            title: ko
              ? "응답 전 연결 끊김 시 클라이언트 판단"
              : "Client decision on dropped connection",
            rows,
          },
        ]}
        verdict={
          isPutRetry
            ? v.narrow
              ? ko
                ? "멱등(GET, PUT, DELETE) = 재전송 가능"
                : "Idempotent (GET, PUT, DELETE): safe"
              : ko
                ? "멱등 요청은 앞 요청이 처리되었든 아니든 새 연결에서 다시 보내도 안전하다"
                : "Idempotent requests can safely retry on a new connection either way"
            : isPostStop
              ? v.narrow
                ? ko
                  ? "비멱등(POST, PATCH) = 자동 재전송 금지"
                  : "POST, PATCH: do not auto-retry"
                : ko
                  ? "비멱등 요청은 RFC 9110 9.2.2절에 따라 저절로 다시 보내면 안 된다(SHOULD NOT)"
                  : "RFC 9110 sec 9.2.2: clients SHOULD NOT auto-retry non-idempotent requests"
              : v.narrow
                ? ko
                  ? "응답 전 끊김 -> 처리 여부 모름"
                  : "Drop before reply -> unknown state"
                : ko
                  ? "응답 없이 TCP 가 끊기면 서버가 요청을 처리했는지 클라이언트는 알 수 없다"
                  : "When TCP drops before any response, the client cannot tell if it ran"
        }
        tone={isPutRetry ? "done" : isPostStop ? "danger" : "focus"}
      />
    );
  },
);
