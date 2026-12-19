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
  | "java-auto"
  | "restricted-5";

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
      label: ko ? "누락 400 과 자바" : "Missing 400 & Java",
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
          state: { mode: "strict", step: "java-auto" },
          caption: ko
            ? "자바 HttpClient 는 URI 에서 Host 를 직접 만들고, 코드로 덮어쓰면 예외를 던진다."
            : "Java HttpClient builds Host from the URI and throws IllegalArgumentException if user code sets it.",
        },
        {
          state: { mode: "strict", step: "restricted-5" },
          caption: ko
            ? "JDK 제한 헤더는 host, connection, content-length 등 다섯이다."
            : "JDK restricts five headers by default: connection, content-length, expect, host and upgrade.",
        },
      ],
    },
  ];
}

export function describe(s: HostState): string {
  return `${s.mode}:${s.step}`;
}
