"use client";

// 리다이렉트: 301, 302, 307, 308 장면 (NET-009).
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
import { describe, scenarios, type RedirectState } from "./frames";

export function HttpRedirectsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "HTTP 리다이렉트 메서드 규칙과 포트 실종, 자바 기본값"
          : "HTTP redirect rules, lost port and Java defaults"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: RedirectState, v) => {
        if (s.mode === "method") {
          const isReq = s.step === "post-req";
          const isOld = s.step === "code-301-302";
          const isNew = s.step === "code-307-308";
          const isHdr = s.step === "follow-headers";

          const rows: readonly CardRow[] = [
            {
              name: "301 / 302",
              value: v.narrow
                ? ko
                  ? "영구(301), 임시(302) -> GET 허용"
                  : "301/302 -> POST may become GET"
                : ko
                  ? "영구(301), 임시(302) -> POST 를 GET 으로 변경 허용"
                  : "Perm (301), Temp (302) -> POST may change to GET",
              tone: isOld ? "focus" : undefined,
              mono: false,
            },
            {
              name: "303",
              value: v.narrow
                ? ko
                  ? "See Other -> GET/HEAD 로 조회"
                  : "See Other -> fetch via GET/HEAD"
                : ko
                  ? "See Other -> GET 또는 HEAD 로 새 주소 가져오기"
                  : "See Other -> fetch target with GET or HEAD",
              tone: isOld ? "teal" : undefined,
              mono: false,
            },
            {
              name: "307 / 308",
              value: v.narrow
                ? ko
                  ? "임시(307), 영구(308) -> POST 유지"
                  : "307/308 -> MUST keep POST"
                : ko
                  ? "임시(307), 영구(308) -> 메서드 유지 필수(POST 그대로)"
                  : "Temp (307), Perm (308) -> MUST keep POST + body",
              tone: isNew ? "done" : undefined,
              mono: !ko,
            },
            {
              name: ko ? "헤더 조정" : "Headers",
              value: v.narrow
                ? ko
                  ? "Location 풀이, Host, Auth 점검"
                  : "Resolve Location, Host, Auth"
                : ko
                  ? "상대 Location 풀이, Host 갱신, Authorization 제거 검토"
                  : "Resolve Location, update Host, review Auth/Cookie",
              tone: isHdr ? "active" : undefined,
              mono: !ko,
            },
          ];

          return (
            <>
              <Block
                key="b-rd-orig"
                x={v.pick(205, 74)}
                y={v.pick(104, 78)}
                w={v.pick(250, 110)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isReq ? "active" : "idle"}
                lift={isReq}
                label="POST /form"
                sub={ko ? "본문 포함 요청" : "With body"}
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-rd-3xx"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(250, 114)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isOld ? "focus" : isNew ? "done" : isHdr ? "teal" : "idle"}
                lift={isOld || isNew}
                label={
                  isNew
                    ? "307 / 308"
                    : isOld
                      ? "301 / 302"
                      : v.narrow
                        ? "Loc: /form2"
                        : "Location: /form2"
                }
                sub={
                  isNew || isOld
                    ? v.narrow
                      ? "/form2"
                      : "Location: /form2"
                    : isHdr
                      ? "RFC 9110 15.4"
                      : "3xx redirect"
                }
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-rd-next"
                x={v.pick(755, 326)}
                y={v.pick(104, 78)}
                w={v.pick(250, 110)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isOld ? "focus" : isNew ? "done" : isHdr ? "active" : "idle"}
                lift={isOld || isNew || isHdr}
                label={isOld ? "GET /form2" : "POST /form2"}
                sub={
                  isOld
                    ? ko
                      ? "본문 없이 전환"
                      : "POST -> GET"
                    : ko
                      ? "같은 본문 유지"
                      : "Same body kept"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-redir"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "RFC 9110 15.4절 리다이렉트 코드 비교" : "RFC 9110 sec 15.4 redirect codes"
                }
                rows={rows}
              />

              <Pill
                key="pill-redir"
                x={v.pick(480, 200)}
                y={v.pick(444, 384)}
                text={
                  isOld
                    ? v.narrow
                      ? ko
                        ? "curl -L 도 301, 302, 303 은 GET 전환"
                        : "curl -L turns POST -> GET on 301-303"
                      : ko
                        ? "초기 브라우저 관례가 굳어져 301, 302, 303 에서 curl -L 도 POST 를 GET 으로 바꾼다"
                        : "Early browser habit stuck: curl -L also switches POST to GET on 301, 302, 303"
                    : isNew
                      ? v.narrow
                        ? ko
                          ? "307, 308 = 메서드 변경 금지(MUST NOT)"
                          : "307, 308 MUST keep method and body"
                        : ko
                          ? "메서드를 반드시 지키라는 뜻을 분명히 하려고 307(임시)과 308(영구)이 추가됐다"
                          : "307 (temporary) and 308 (permanent) were added so clients MUST keep the method"
                      : isHdr
                        ? v.narrow
                          ? ko
                            ? "다른 도메인 이동 시 Auth, Cookie 주의"
                            : "Watch Auth/Cookie across origins"
                          : ko
                            ? "새 대상에 맞춰 Host 를 바꾸고, 다른 출처로 갈 때는 Authorization 과 Cookie 제거를 고려한다"
                            : "Replace generated Host and consider dropping sensitive Authorization or Cookie headers"
                        : v.narrow
                          ? ko
                            ? "Location 은 상대 참조(/form2)도 가능"
                            : "Location may be a relative URI"
                          : ko
                            ? "Location 헤더는 절대 주소뿐 아니라 /form2 같은 상대 참조도 허용한다(RFC 9110 10.2.2)"
                            : "Location accepts relative references like /form2 resolved against the original URI"
                }
                tone={isNew ? "done" : isOld ? "focus" : isHdr ? "active" : "teal"}
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Docker nginx port 80 -> 8080 lost port & Java HttpClient NEVER default
        const isDock = s.step === "docker-8080";
        const isLost = s.step === "port-lost";
        const isRel = s.step === "rel-fixed";
        const isJava = s.step === "java-never";

        const cli: Point = v.pick({ x: 165, y: 108 }, { x: 64, y: 78 });
        const srv: Point = v.pick({ x: 795, y: 108 }, { x: 336, y: 78 });
        const dsz = v.pick(62, 40);
        const off = v.pick(46, 28);

        const rows: readonly CardRow[] = [
          {
            name: ko ? "요청" : "Request",
            value: v.narrow ? "GET :8080/docs (no /)" : "GET http://localhost:8080/docs (no /)",
            tone: isDock ? "active" : undefined,
          },
          {
            name: ko ? "nginx 기본" : "nginx def",
            value: v.narrow
              ? "301 http://localhost/docs/"
              : "301 Location: http://localhost/docs/ (8080!)",
            tone: isLost ? "danger" : undefined,
          },
          {
            name: ko ? "상대 설정" : "Rel off",
            value: v.narrow
              ? "abs_redir off -> /docs/ -> 200"
              : "absolute_redirect off -> Location: /docs/ -> 200",
            tone: isRel ? "done" : undefined,
          },
          {
            name: "Java 21",
            value: v.narrow
              ? ko
                ? "HttpClient: NEVER vs URLConn true"
                : "HttpClient NEVER vs URLConn true"
              : ko
                ? "HttpClient: NEVER 기본 (NORMAL 로 변경) vs HttpURLConn true"
                : "HttpClient: NEVER default (use NORMAL) vs HttpURLConn true",
            tone: isJava ? "focus" : undefined,
            mono: !ko,
          },
        ];

        return (
          <>
            <Wire
              key="w-port"
              from={{ x: cli.x + off, y: cli.y }}
              to={{ x: srv.x - off, y: srv.y }}
              tone={isLost ? "danger" : isRel ? "done" : isJava ? "focus" : "active"}
              active
              arrow
            />

            <Device
              key="dev-cli"
              kind="pc"
              x={cli.x}
              y={cli.y}
              size={dsz}
              label={isJava ? "HttpClient" : "curl"}
              labelSize={v.pick(15.5, 12)}
              tone={isJava ? "focus" : "active"}
            />
            <Device
              key="dev-ngx"
              kind="server"
              x={srv.x}
              y={srv.y}
              size={dsz}
              label="nginx :80"
              labelSize={v.pick(15.5, 12)}
              tone={isLost ? "danger" : isRel ? "done" : "teal"}
              lift={isLost || isRel}
            />

            <Block
              key="b-port-mid"
              x={v.pick(480, 200)}
              y={v.pick(108, 78)}
              w={v.pick(310, 158)}
              h={v.pick(60, 48)}
              depth={v.pick(8, 5)}
              tone={isLost ? "danger" : isRel ? "done" : isJava ? "focus" : "active"}
              lift
              label={
                isDock
                  ? "host :8080 -> :80"
                  : isLost
                    ? "http://localhost/docs/"
                    : isRel
                      ? "Location: /docs/"
                      : "Redirect.NEVER"
              }
              sub={
                isDock
                  ? "GET /docs"
                  : isLost
                    ? ko
                      ? "포트 8080 실종!"
                      : "Port 8080 vanished!"
                    : isRel
                      ? "-> :8080/docs/ 200"
                      : ko
                        ? "301 응답 그대로 반환"
                        : "Returns 301 as is"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-port"
              x={v.pick(480, 200)}
              y={v.pick(294, 236)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko
                  ? "컨테이너 포트 실종과 자바 Redirect 정책"
                  : "Container port loss and Java Redirect policy"
              }
              rows={rows}
            />

            <Pill
              key="pill-port"
              x={v.pick(480, 200)}
              y={v.pick(448, 386)}
              text={
                isLost
                  ? v.narrow
                    ? ko
                      ? "nginx 가 내부 80 만 알아 8080 누락"
                      : "nginx only knows port 80, drops 8080"
                    : ko
                      ? "컨테이너 안 nginx 는 자기가 80번에서 듣는다고 알아 Location 에서 8080 이 빠진다"
                      : "nginx inside Docker thinks it listens on 80, so absolute Location omits 8080"
                  : isRel
                    ? v.narrow
                      ? ko
                        ? "absolute_redirect off 로 상대 경로 응답"
                        : "absolute_redirect off keeps port 8080"
                      : ko
                        ? "absolute_redirect off 를 쓰면 상대 참조 /docs/ 가 와서 원래 호스트와 포트 8080 을 지킨다"
                        : "absolute_redirect off returns relative /docs/, preserving host and port 8080"
                    : isJava
                      ? v.narrow
                        ? ko
                          ? "NORMAL: HTTPS -> HTTP 만 제외하고 추적"
                          : "NORMAL follows all except HTTPS -> HTTP"
                        : ko
                          ? "HttpClient.Redirect.NORMAL 은 HTTPS -> HTTP 다운그레이드만 빼고 따라가며 previousResponse() 로 본다"
                          : "Redirect.NORMAL follows all except HTTPS->HTTP; previousResponse() inspects hops"
                      : v.narrow
                        ? ko
                          ? "Docker -p 8080:80 환경의 /docs 요청"
                          : "Request /docs via Docker -p 8080:80"
                        : ko
                          ? "디렉터리 주소 끝에 / 를 빼고 요청하면 nginx 가 301 로 /docs/ 리다이렉트를 보낸다"
                          : "Requesting a directory without a trailing slash makes nginx send a 301 redirect"
              }
              tone={isLost ? "danger" : isRel ? "done" : isJava ? "focus" : "active"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
