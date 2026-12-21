"use client";

// Host 헤더와 가상 호스트 장면 (NET-009).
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
import { describe, scenarios, type HostState } from "./frames";

export function HttpHostHeaderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "Host 헤더의 가상 호스트 구분과 400 거절 규칙"
          : "Host header virtual hosting and 400 rejection"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: HostState, v) => {
        if (s.mode === "vhost") {
          const isOrig = s.step === "origin-form";
          const isShop = s.step === "route-shop";
          const isBlog = s.step === "route-blog";
          const isSum = s.step === "host-summary";

          const cli: Point = v.pick({ x: 145, y: 120 }, { x: 58, y: 82 });
          const srv: Point = v.pick({ x: 470, y: 120 }, { x: 186, y: 82 });
          const shop: Point = v.pick({ x: 785, y: 74 }, { x: 322, y: 58 });
          const blog: Point = v.pick({ x: 785, y: 170 }, { x: 322, y: 126 });
          const dsz = v.pick(62, 40);
          const off = v.pick(42, 26);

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
            <>
              <Wire
                key="w-cli-srv"
                from={{ x: cli.x + off, y: cli.y }}
                to={{ x: srv.x - off, y: srv.y }}
                tone={isBlog ? "teal" : "active"}
                active
                arrow
              />
              <Wire
                key="w-srv-shop"
                from={{ x: srv.x + off, y: srv.y - v.pick(12, 8) }}
                to={{ x: shop.x - v.pick(88, 58), y: shop.y }}
                tone={isShop || isSum ? "done" : "idle"}
                active={isShop || isSum}
                arrow={isShop || isSum}
              />
              <Wire
                key="w-srv-blog"
                from={{ x: srv.x + off, y: srv.y + v.pick(12, 8) }}
                to={{ x: blog.x - v.pick(88, 58), y: blog.y }}
                tone={isBlog || isSum ? "teal" : "idle"}
                active={isBlog || isSum}
                arrow={isBlog || isSum}
              />

              <Device
                key="dev-cli"
                kind="pc"
                x={cli.x}
                y={cli.y}
                size={dsz}
                label={ko ? "클라이언트" : "Client"}
                labelSize={v.pick(15.5, 12)}
                tone="active"
              />
              <Device
                key="dev-srv"
                kind="server"
                x={srv.x}
                y={srv.y}
                size={dsz}
                label="203.0.113.10:80"
                labelSize={v.pick(15.5, 12)}
                tone={isOrig ? "focus" : "teal"}
                lift={isShop || isBlog}
              />

              <Block
                key="b-shop"
                x={shop.x}
                y={shop.y}
                w={v.pick(168, 112)}
                h={v.pick(58, 44)}
                depth={v.pick(8, 5)}
                tone={isShop || isSum ? "done" : "idle"}
                lift={isShop}
                label="shop.example"
                sub={ko ? "가상 호스트 1" : "VHost 1"}
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-blog"
                x={blog.x}
                y={blog.y}
                w={v.pick(168, 112)}
                h={v.pick(58, 44)}
                depth={v.pick(8, 5)}
                tone={isBlog || isSum ? "teal" : "idle"}
                lift={isBlog}
                label="blog.example"
                sub={ko ? "가상 호스트 2" : "VHost 2"}
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-vhost"
                x={v.pick(480, 200)}
                y={v.pick(322, 268)}
                w={v.pick(720, 358)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "요청 줄(origin-form)과 Host 헤더" : "Request line (origin-form) and Host"
                }
                rows={rows}
              />

              <Pill
                key="pill-vhost"
                x={v.pick(480, 200)}
                y={v.pick(454, 396)}
                text={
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
                tone={isBlog ? "teal" : isShop ? "done" : isSum ? "focus" : "active"}
                size={v.pick(15.5, 12)}
              />
            </>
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
            value: v.narrow
              ? "authority -> Host"
              : "http://localhost:8080/ -> Host: localhost:8080",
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
          <>
            <Block
              key="b-req-case"
              x={v.pick(268, 108)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isMiss || isDup ? "danger" : isUri ? "focus" : "teal"}
              lift
              label={
                isMiss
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
                        : "Request to a proxy"
              }
              sub={
                isMiss
                  ? "GET /hello.txt HTTP/1.1"
                  : isDup
                    ? "Host: a / Host: b"
                    : isUri
                      ? "http://localhost:8080"
                      : v.narrow
                        ? "absolute-form"
                        : "GET http://shop.example/ HTTP/1.1"
              }
              mono={isUri || isAbs}
              size={v.pick(15.5, 12)}
            />
            <Block
              key="b-res-case"
              x={v.pick(692, 292)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isMiss || isDup ? "danger" : isUri ? "focus" : "done"}
              lift
              label={
                isMiss || isDup
                  ? "400 Bad Request"
                  : isUri
                    ? "Host: localhost:8080"
                    : "shop.example"
              }
              sub={
                isMiss || isDup
                  ? "RFC 9112 sec 3.2 MUST"
                  : isUri
                    ? ko
                      ? "authority 그대로"
                      : "authority, as is"
                    : ko
                      ? "요청 줄의 호스트를 씀"
                      : "request-target host"
              }
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-host-strict"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko
                  ? "Host 필수 규칙과 값을 정하는 법"
                  : "Mandatory Host and where its value comes from"
              }
              rows={rows}
            />

            <Pill
              key="pill-strict"
              x={v.pick(480, 200)}
              y={v.pick(444, 384)}
              text={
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
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
