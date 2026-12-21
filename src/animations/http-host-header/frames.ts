// Host 헤더와 가상 호스트 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type HostStep =
  | "origin-form"
  | "route-shop"
  | "route-blog"
  | "host-summary"
  | "missing-host"
  | "dup-host"
  | "uri-to-host"
  | "absolute-form";

export interface HostState {
  mode: "vhost" | "strict";
  step: HostStep;
}

export function scenarios(locale: Locale): readonly Scenario<HostState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "가상 호스트" : "Virtual hosting",
      frames: [
        {
          state: { mode: "vhost", step: "origin-form" },
          caption: ko
            ? "요청 줄은 보통 경로와 쿼리만 담는 origin-form 이라 사이트 이름이 빠져 있다."
            : "The request line usually carries only path and query (origin-form), with no site name.",
        },
        {
          state: { mode: "vhost", step: "route-shop" },
          caption: ko
            ? "같은 IP 와 80번 포트로 들어와도 Host: shop.example 을 보고 쇼핑몰로 보낸다."
            : "Even on the same IP and port 80, Host: shop.example routes the request to the shop site.",
        },
        {
          state: { mode: "vhost", step: "route-blog" },
          caption: ko
            ? "Host: blog.example 이 오면 같은 서버가 블로그 사이트의 응답을 돌려준다."
            : "With Host: blog.example, the same server answers from the blog site instead.",
        },
        {
          state: { mode: "vhost", step: "host-summary" },
          caption: ko
            ? "IP 와 포트가 건물 주소라면 Host 헤더는 봉투에 적는 회사 이름 역할을 한다."
            : "If IP and port are the street address, Host is the company name on the envelope.",
        },
      ],
    },
    {
      label: ko ? "400 과 Host 값" : "400 and the Host value",
      frames: [
        {
          state: { mode: "strict", step: "missing-host" },
          caption: ko
            ? "HTTP/1.1 요청에 Host 가 빠지면 서버는 400 Bad Request 로 거절해야 한다(MUST)."
            : "An HTTP/1.1 request missing Host must be rejected with 400 Bad Request.",
        },
        {
          state: { mode: "strict", step: "dup-host" },
          caption: ko
            ? "Host 줄이 둘 이상이거나 값이 잘못돼도 400 을 돌려주며 nginx 도 똑같이 거절한다."
            : "Two Host lines or an invalid value also require 400; nginx rejects both.",
        },
        {
          state: { mode: "strict", step: "uri-to-host" },
          caption: ko
            ? "클라이언트는 대상 URI 의 호스트와 포트를 Host 값으로 그대로 보내고 사용자 정보는 뺀다(MUST)."
            : "The client sends the target URI's host and port as the Host value, minus any userinfo (MUST).",
        },
        {
          state: { mode: "strict", step: "absolute-form" },
          caption: ko
            ? "프록시에는 요청 줄에 URI 전체를 쓰고, 받는 쪽(프록시나 원 서버)은 Host 대신 그 호스트를 쓴다."
            : "To a proxy the request line carries the whole URI; the receiver (proxy or origin server) uses that host, not Host.",
        },
      ],
    },
  ];
}

export function describe(s: HostState): string {
  return `${s.mode}:${s.step}`;
}
