"use client";

// Host 헤더와 가상 호스트 장면 (NET-009).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type HostState } from "./frames";

export default scene(
  {
    ko: "Host 헤더의 가상 호스트 구분과 400 거절 규칙",
    en: "Host header virtual hosting and 400 rejection",
  },
  { scenarios, describe },
  (s: HostState, v, ko) => {
    if (s.mode === "vhost") {
      const isOrig = s.step === "origin-form";
      const isShop = s.step === "route-shop";
      const isBlog = s.step === "route-blog";
      const isSum = s.step === "host-summary";

      const rows: readonly CardRow[] = [
        {
          name: ko ? "요청 줄" : "Start",
          value: isBlog ? "GET /posts HTTP/1.1" : "GET /items?p=1 HTTP/1.1",
          tone: isOrig ? "active" : undefined,
        },
        {
          name: "Host",
          value: isBlog ? "blog.example" : "shop.example",
          tone: isShop ? "done" : isBlog ? "teal" : undefined,
        },
        {
          name: ko ? "목적지" : "Target",
          value: isBlog
            ? "203.0.113.10:80 -> blog"
            : isShop || isSum
              ? "203.0.113.10:80 -> shop"
              : "203.0.113.10:80 (?)",
          tone: isSum ? "focus" : undefined,
        },
      ];

      return (
        <Lineup
          items={[
            { id: "client", kind: "pc", label: ko ? "클라이언트" : "Client", tone: "active" },
            {
              id: "server",
              kind: "server",
              label: "203.0.113.10:80",
              tone: isOrig ? "focus" : "teal",
              lift: isShop || isBlog,
            },
            [
              {
                id: "shop",
                label: "shop.example",
                sub: ko ? "가상 호스트 1" : "VHost 1",
                tone: isShop || isSum ? "done" : "idle",
                lift: isShop,
              },
              {
                id: "blog",
                label: "blog.example",
                sub: ko ? "가상 호스트 2" : "VHost 2",
                tone: isBlog || isSum ? "teal" : "idle",
                lift: isBlog,
              },
            ],
          ]}
          roads={[
            { from: "client", to: "server", tone: isBlog ? "teal" : "active", active: true },
            {
              from: "server",
              to: "shop",
              tone: isShop || isSum ? "done" : "idle",
              active: isShop || isSum,
            },
            {
              from: "server",
              to: "blog",
              tone: isBlog || isSum ? "teal" : "idle",
              active: isBlog || isSum,
            },
          ]}
          cards={[
            {
              id: "request",
              title: ko
                ? "요청 줄(origin-form)과 Host 헤더"
                : "Request line (origin-form) and Host",
              rows,
            },
          ]}
          tone={isBlog ? "teal" : isShop ? "done" : isSum ? "focus" : "active"}
          verdict={
            isOrig
              ? v.narrow
                ? ko
                  ? "요청 줄에는 도메인 이름이 없다"
                  : "No domain in request line"
                : ko
                  ? "origin-form 은 경로와 쿼리만 보내므로 서버가 사이트 이름을 모른다"
                  : "origin-form sends only path and query, omitting the domain name"
              : isSum
                ? v.narrow
                  ? ko
                    ? "IP:포트 = 건물, Host = 회사 이름"
                    : "IP:port = building, Host = suite"
                  : ko
                    ? "한 IP 와 포트에 여러 사이트를 올릴 때 Host 로 어느 사이트인지 가른다"
                    : "Host lets one IP and port serve many sites (virtual hosting)"
                : v.narrow
                  ? `Host: ${isBlog ? "blog" : "shop"}.example -> ${isBlog ? "blog" : "shop"}`
                  : ko
                    ? `같은 203.0.113.10:80 이어도 Host: ${isBlog ? "blog" : "shop"}.example 로 구분한다`
                    : `On 203.0.113.10:80, Host: ${isBlog ? "blog" : "shop"}.example selects the right site`
          }
        />
      );
    }

    // Scenario 1: 누락과 중복은 400, Host 값은 대상 URI 의 authority, absolute-form 이면 Host 무시
    const isMiss = s.step === "missing-host";
    const isDup = s.step === "dup-host";
    const isUri = s.step === "uri-to-host";
    const isAbs = s.step === "absolute-form";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "누락" : "Missing",
        value: v.narrow
          ? "GET / HTTP/1.1 (no Host) -> 400"
          : "GET /hello.txt HTTP/1.1 (no Host) -> 400",
        tone: isMiss ? "danger" : undefined,
      },
      {
        name: ko ? "중복" : "Duplicate",
        value: "Host: a + Host: b -> 400 Bad Request",
        tone: isDup ? "danger" : undefined,
      },
      {
        name: ko ? "URI 에서" : "From URI",
        value: v.narrow ? "authority -> Host" : "http://localhost:8080/ -> Host: localhost:8080",
        tone: isUri ? "focus" : undefined,
      },
      {
        name: ko ? "프록시" : "Via proxy",
        value: v.narrow
          ? ko
            ? "absolute-form, Host 무시"
            : "absolute-form, Host ignored"
          : ko
            ? "GET http://shop.example/ HTTP/1.1 (Host 무시)"
            : "GET http://shop.example/ HTTP/1.1 (Host ignored)",
        tone: isAbs ? "teal" : undefined,
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "req-case",
            label: isMiss
              ? ko
                ? "Host 헤더 없음"
                : "No Host header"
              : isDup
                ? ko
                  ? "Host 줄이 2개"
                  : "Two Host lines"
                : isUri
                  ? ko
                    ? "대상 URI"
                    : "Target URI"
                  : ko
                    ? "프록시로 보내는 요청"
                    : "Request to a proxy",
            sub: isMiss
              ? "GET /hello.txt HTTP/1.1"
              : isDup
                ? "Host: a / Host: b"
                : isUri
                  ? "http://localhost:8080"
                  : v.narrow
                    ? "absolute-form"
                    : "GET http://shop.example/ HTTP/1.1",
            tone: isMiss || isDup ? "danger" : isUri ? "focus" : "teal",
            lift: true,
            mono: isUri || isAbs,
          },
          {
            id: "res-case",
            label:
              isMiss || isDup ? "400 Bad Request" : isUri ? "Host: localhost:8080" : "shop.example",
            sub:
              isMiss || isDup
                ? "RFC 9112 sec 3.2 MUST"
                : isUri
                  ? ko
                    ? "authority 그대로"
                    : "authority, as is"
                  : ko
                    ? "요청 줄의 호스트를 씀"
                    : "request-target host",
            tone: isMiss || isDup ? "danger" : isUri ? "focus" : "done",
            lift: true,
          },
        ]}
        cards={[
          {
            id: "host-strict",
            title: ko
              ? "Host 필수 규칙과 값을 정하는 법"
              : "Mandatory Host and where its value comes from",
            rows,
          },
        ]}
        verdict={
          isMiss || isDup
            ? v.narrow
              ? ko
                ? "0개 또는 2개 이상 -> 400 MUST"
                : "0 or 2+ Host lines -> 400 MUST"
              : ko
                ? "모든 HTTP/1.1 요청은 정확한 Host 한 줄이 필수며 어기면 400 으로 거절한다"
                : "Every HTTP/1.1 request MUST have exactly one valid Host line or get 400"
            : isUri
              ? v.narrow
                ? ko
                  ? "Host = URI 의 호스트:포트"
                  : "Host = URI host:port"
                : ko
                  ? "클라이언트는 대상 URI 의 호스트와 포트를 그대로 Host 로 보내야 한다"
                  : "The client MUST send the target URI's host and port as Host"
              : v.narrow
                ? ko
                  ? "absolute-form 이면 Host 무시"
                  : "absolute-form: Host ignored"
                : ko
                  ? "요청 줄에 URI 전체가 오면 받는 쪽(프록시나 원 서버)은 Host 대신 그 호스트를 쓴다"
                  : "With the whole URI in the request line, the receiver (proxy or origin server) uses that host, not Host"
        }
        tone={isMiss || isDup ? "danger" : isUri ? "focus" : "teal"}
      />
    );
  },
);
