// 리다이렉트: 301, 302, 307, 308 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type RedirectStep =
  | "post-req"
  | "code-301-302"
  | "code-307-308"
  | "follow-headers"
  | "docker-8080"
  | "port-lost"
  | "rel-fixed"
  | "curl-follow";

export interface RedirectState {
  mode: "method" | "port";
  step: RedirectStep;
}

export function scenarios(locale: Locale): readonly Scenario<RedirectState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "301/302 대 307/308" : "301/302 vs 307/308",
      frames: [
        {
          state: { mode: "method", step: "post-req" },
          caption: ko
            ? "POST /form 요청에 서버가 Location: /form2 로 주소를 옮기라고 답한다."
            : "The server answers POST /form with a 3xx redirect and Location: /form2.",
        },
        {
          state: { mode: "method", step: "code-301-302" },
          caption: ko
            ? "301 과 302 는 초기 브라우저 관례 탓에 POST 를 GET 으로 바꿔 따라가도 된다."
            : "301 and 302 historically allow changing POST to GET (and 303 asks for GET/HEAD).",
        },
        {
          state: { mode: "method", step: "code-307-308" },
          caption: ko
            ? "307 과 308 은 메서드를 바꾸면 안 되므로 같은 본문을 담아 POST /form2 로 보낸다."
            : "307 and 308 forbid changing the method, resending POST /form2 with the same body.",
        },
        {
          state: { mode: "method", step: "follow-headers" },
          caption: ko
            ? "따라갈 때 Location 을 풀고 Host 를 고치며 Authorization, Cookie 를 살핀다."
            : "When following, resolve Location, update Host, and consider stripping Authorization or Cookie.",
        },
      ],
    },
    {
      label: ko ? "포트 실종과 curl -L" : "Lost port & curl -L",
      frames: [
        {
          state: { mode: "port", step: "docker-8080" },
          caption: ko
            ? "컨테이너 안 80번 nginx 를 호스트 8080 으로 열고 끝 / 없는 /docs 를 요청한다."
            : "nginx listens on port 80 inside Docker mapped to 8080; client requests /docs without slash.",
        },
        {
          state: { mode: "port", step: "port-lost" },
          caption: ko
            ? "기본 설정이면 Location: http://localhost/docs/ 로 8080 이 빠진다."
            : "Default absolute_redirect on sends Location: http://localhost/docs/, losing port 8080.",
        },
        {
          state: { mode: "port", step: "rel-fixed" },
          caption: ko
            ? "absolute_redirect off 면 상대 /docs/ 가 와서 8080 을 지키고 200 을 받는다."
            : "With absolute_redirect off, relative /docs/ resolves to localhost:8080/docs/ and succeeds.",
        },
        {
          state: { mode: "port", step: "curl-follow" },
          caption: ko
            ? "따라갈지는 클라이언트 몫이다. curl 은 -L 이 없으면 301 에서 멈추고, -L 을 주면 따라간다."
            : "Following is up to the client: without -L, curl stops at the 301, and with -L it follows.",
        },
      ],
    },
  ];
}

export function describe(s: RedirectState): string {
  return `${s.mode}:${s.step}`;
}
