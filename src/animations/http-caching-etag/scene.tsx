"use client";

// 캐시와 조건부 요청: ETag, 304 장면 (NET-009).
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
import { describe, scenarios, type CacheState } from "./frames";

export function HttpCachingEtagScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "HTTP 캐시 신선 기간, ETag 와 304, no-cache 대 no-store"
          : "HTTP caching, ETag 304 and Cache-Control"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CacheState, v) => {
        if (s.mode === "revalidate") {
          const is200 = s.step === "store-200";
          const isFresh = s.step === "fresh-hit";
          const isStale = s.step === "stale-ask";
          const is304 = s.step === "reply-304";
          const isJava = s.step === "java-304";

          const cli: Point = v.pick({ x: 165, y: 108 }, { x: 64, y: 78 });
          const srv: Point = v.pick({ x: 795, y: 108 }, { x: 336, y: 78 });
          const dsz = v.pick(62, 40);
          const off = v.pick(46, 28);

          const rows: readonly CardRow[] = [
            {
              name: ko ? "신선 순서" : "Freshness",
              value: v.narrow
                ? "s-maxage > max-age > Exp > 10%"
                : "s-maxage > max-age > Expires-Date > ~10%",
              tone: isFresh ? "done" : undefined,
            },
            {
              name: "ETag",
              value: v.narrow
                ? '"6b21362d-c" (mtime-size)'
                : '"6b21362d-c" (mtime hex - size 12 hex)',
              tone: is200 ? "active" : undefined,
            },
            {
              name: ko ? "조건부 GET" : "Cond GET",
              value: v.narrow
                ? "If-None-Match -> 304 (0 B)"
                : 'If-None-Match: "6b21362d-c" -> 304 (0 B)',
              tone: isStale ? "focus" : is304 ? "teal" : undefined,
            },
            {
              name: "Java 21",
              value: v.narrow
                ? ko
                  ? 'HttpClient: 304 + "" (앱이 저장)'
                  : '304 + "" body (app caches copy)'
                : ko
                  ? 'HttpClient: 304 + body "" (저장은 앱 코드 몫)'
                  : 'HttpClient: 304 + body "" (app caches copy)',
              tone: isJava ? "focus" : undefined,
              mono: false,
            },
          ];

          return (
            <>
              <Wire
                key="w-cache"
                from={{ x: cli.x + off, y: cli.y }}
                to={{ x: srv.x - off, y: srv.y }}
                tone={isFresh ? "idle" : is304 ? "teal" : isStale ? "focus" : "active"}
                active={!isFresh}
                arrow={!isFresh}
                broken={isFresh}
              />

              <Device
                key="dev-cache"
                kind="pc"
                x={cli.x}
                y={cli.y}
                size={dsz}
                label={ko ? "캐시 / 앱" : "Cache"}
                labelSize={v.pick(15.5, 12)}
                tone={isFresh || is304 ? "done" : "active"}
                lift={isFresh || is304}
              />
              <Device
                key="dev-orig"
                kind="server"
                x={srv.x}
                y={srv.y}
                size={dsz}
                label="nginx"
                labelSize={v.pick(15.5, 12)}
                tone={isStale || is304 ? "teal" : "idle"}
                lift={isStale || is304}
              />

              <Block
                key="b-cache-msg"
                x={v.pick(480, 200)}
                y={v.pick(108, 78)}
                w={v.pick(310, 158)}
                h={v.pick(60, 48)}
                depth={v.pick(8, 5)}
                tone={
                  is200 ? "active" : isFresh ? "done" : isStale ? "focus" : is304 ? "teal" : "focus"
                }
                lift
                label={
                  is200
                    ? "200 OK + 12 B"
                    : isFresh
                      ? ko
                        ? "20s <= 60s (신선)"
                        : "20s <= 60s (fresh)"
                      : isStale
                        ? "If-None-Match"
                        : is304
                          ? "304 (0 B body)"
                          : 'r3.body() -> ""'
                }
                sub={
                  is200
                    ? "max-age=60"
                    : isFresh
                      ? ko
                        ? "서버 요청 생략"
                        : "No network call"
                      : isStale
                        ? "65s > 60s (stale)"
                        : is304
                          ? ko
                            ? "저장 본문 12 B 재사용"
                            : "Reuse stored 12 B"
                          : ko
                            ? "HttpClient 자동 캐시 X"
                            : "No built-in cache"
                }
                mono={is200 || isStale || isJava}
                size={v.pick(15, 12)}
              />

              <Card
                key="card-cache"
                x={v.pick(480, 200)}
                y={v.pick(294, 236)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "RFC 9111 신선 기간과 조건부 재검증" : "RFC 9111 freshness and revalidation"
                }
                rows={rows}
              />

              <Pill
                key="pill-cache"
                x={v.pick(480, 200)}
                y={v.pick(448, 386)}
                text={
                  isFresh
                    ? v.narrow
                      ? ko
                        ? "신선(fresh) = 서버에 안 묻고 바로 사용"
                        : "Fresh = serve directly from cache"
                      : ko
                        ? "신선 기간은 s-maxage, max-age, Expires-Date, Last-Modified 의 ~10% 순으로 정한다"
                        : "Freshness priority: s-maxage, max-age, Expires minus Date, then ~10% heuristic"
                    : isStale
                      ? v.narrow
                        ? ko
                          ? "상한(stale) 응답은 버리지 않고 재확인"
                          : "Stale copy is kept and revalidated"
                        : ko
                          ? "상한 우유는 버리지만 상한 응답은 ETag(If-None-Match)로 서버에 확인한다"
                          : "A stale copy is not discarded; it asks the server with If-None-Match"
                      : is304
                        ? v.narrow
                          ? ko
                            ? "304 = 헤더만 갱신, 본문은 캐시 재사용"
                            : "304 refreshes headers, reuses body"
                          : ko
                            ? "304 는 ETag, Date, Cache-Control, Expires, Content-Location, Vary 를 갱신한다"
                            : "304 carries updated ETag, Date, Cache-Control, Expires, Content-Location, Vary"
                        : isJava
                          ? v.narrow
                            ? ko
                              ? "HttpClient 는 304 본문을 채워 주지 않음"
                              : "HttpClient leaves 304 body empty"
                            : ko
                              ? "자바 HttpClient 로 조건부 GET 을 보내면 304 와 빈 본문이 오므로 캐시 저장은 직접 구현한다"
                              : "Java HttpClient returns 304 and empty body; storing the cached body is app code"
                          : v.narrow
                            ? ko
                              ? 'nginx ETag: "%xT-%xO" (시각-크기)'
                              : 'nginx ETag: "%xT-%xO" (mtime-size)'
                            : ko
                              ? 'nginx 정적 파일 ETag "6b21362d-c" 는 수정 시각과 크기 12 의 16진수다'
                              : 'nginx static ETag "6b21362d-c" encodes mtime and size 12 in hex'
                }
                tone={isFresh ? "done" : is304 ? "teal" : isStale || isJava ? "focus" : "active"}
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Strong vs weak ETag, If-None-Match weak comparison (304 vs 412), no-cache vs no-store
        const isSW = s.step === "strong-weak";
        const isMatch = s.step === "weak-match";
        const isNoCache = s.step === "no-cache";
        const isNoStore = s.step === "no-store";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "강함 vs 약함" : "Strong/Weak",
            value: v.narrow
              ? '"1" (byte) vs W/"1" (gzip)'
              : '"1" (byte-exact) vs W/"1" (gzip W/"...-444")',
            tone: isSW ? "active" : undefined,
          },
          {
            name: ko ? "약한 비교" : "Weak match",
            value: v.narrow
              ? 'W/"v1"=="v1" -> 304 / PUT 412'
              : 'W/"v1" == "v1" -> GET/HEAD 304, PUT 412',
            tone: isMatch ? "teal" : undefined,
          },
          {
            name: "no-cache",
            value: v.narrow
              ? ko
                ? "저장 허용, 매번 서버 확인 필수"
                : "May store, revalidate each time"
              : ko
                ? "저장 허용, 다시 쓸 때마다 먼저 서버 확인 필수"
                : "May store, MUST validate before every reuse",
            tone: isNoCache ? "focus" : undefined,
            mono: false,
          },
          {
            name: "no-store",
            value: v.narrow
              ? ko
                ? "요청과 응답 모두 저장 금지"
                : "MUST NOT store req or reply"
              : ko
                ? "요청과 응답 모두 저장 금지 (재사용할 사본 없음)"
                : "MUST NOT store request or response anywhere",
            tone: isNoStore ? "danger" : undefined,
            mono: false,
          },
        ];

        return (
          <>
            <Block
              key="b-dir-left"
              x={v.pick(268, 108)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isSW ? "active" : isMatch ? "teal" : isNoCache ? "focus" : "idle"}
              lift={isSW || isMatch || isNoCache}
              label={isNoCache || isNoStore ? "Cache-Control: no-cache" : 'W/"v1" vs "v1"'}
              sub={
                isNoCache || isNoStore
                  ? ko
                    ? "저장 OK + 매번 재검증"
                    : "Store OK + revalidate"
                  : ko
                    ? "강한 비교 X / 약한 비교 O"
                    : "Strong: no / Weak: yes"
              }
              mono
              size={v.pick(15, 12)}
            />
            <Block
              key="b-dir-right"
              x={v.pick(692, 292)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isNoStore ? "danger" : isMatch ? "teal" : "idle"}
              lift={isNoStore || isMatch}
              label={isNoCache || isNoStore ? "Cache-Control: no-store" : "If-None-Match: *"}
              sub={
                isNoCache || isNoStore
                  ? ko
                    ? "저장 자체를 금지"
                    : "Do NOT store at all"
                  : ko
                    ? "PUT 덮어쓰기 방지 -> 412"
                    : "PUT lost-update -> 412"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-dir"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko
                  ? "ETag 비교 규칙과 Cache-Control 지시어"
                  : "ETag comparison and Cache-Control directives"
              }
              rows={rows}
            />

            <Pill
              key="pill-dir"
              x={v.pick(480, 200)}
              y={v.pick(444, 384)}
              text={
                isMatch
                  ? v.narrow
                    ? ko
                      ? "If-None-Match 는 약한 비교(W/ 무시)"
                      : "If-None-Match uses weak comparison"
                    : ko
                      ? "If-None-Match 는 약한 비교로 W/ 를 떼고 견주며, PUT 에 * 를 붙이면 덮어쓰기를 412 로 막는다"
                      : "If-None-Match ignores W/; PUT with If-None-Match: * prevents lost updates with 412"
                  : isNoCache
                    ? v.narrow
                      ? ko
                        ? "no-cache = 저장 가능, 매번 재검증"
                        : "no-cache = store, always revalidate"
                      : ko
                        ? "no-cache 는 캐시하지 말라는 뜻이 아니라 매번 서버에 먼저 확인하라는 뜻이다(RFC 9111 5.2.2.4)"
                        : "no-cache does not forbid storage; it requires revalidation before reuse (RFC 9111 5.2.2.4)"
                    : isNoStore
                      ? v.narrow
                        ? ko
                          ? "no-store = 저장 금지 (민감 데이터)"
                          : "no-store = never store in cache"
                        : ko
                          ? "저장 자체를 막는 지시어는 no-store 지만, RFC 는 프라이버시 보장 수단은 아니라고 덧붙인다"
                          : "no-store forbids storing, though RFC 9111 notes it alone cannot guarantee privacy"
                      : v.narrow
                        ? ko
                          ? "nginx gzip 압축 시 ETag 에 W/ 붙음"
                          : "nginx gzip turns ETag into weak W/"
                        : ko
                          ? "nginx 는 압축해 보낼 때 원본 크기 기반 ETag 앞에 W/ 를 붙여 약한 검증자로 바꾼다"
                          : "nginx prefixes W/ when serving gzipped files, marking the validator as weak"
              }
              tone={isNoStore ? "danger" : isNoCache ? "focus" : isMatch ? "teal" : "active"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
