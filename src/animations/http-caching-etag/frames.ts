// 캐시와 조건부 요청: ETag, 304 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type CacheStep =
  | "store-200"
  | "fresh-hit"
  | "stale-ask"
  | "reply-304"
  | "client-304"
  | "strong-weak"
  | "weak-match"
  | "no-cache"
  | "no-store";

export interface CacheState {
  mode: "revalidate" | "directives";
  step: CacheStep;
}

export function scenarios(locale: Locale): readonly Scenario<CacheState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "신선 기간과 304" : "Freshness & 304",
      frames: [
        {
          state: { mode: "revalidate", step: "store-200" },
          caption: ko
            ? "첫 GET 이 200 OK, max-age=60, ETag 와 본문 12바이트를 받아 캐시에 저장한다."
            : "The first GET stores 200 OK, max-age=60, ETag and the 12-byte body in cache.",
        },
        {
          state: { mode: "revalidate", step: "fresh-hit" },
          caption: ko
            ? "20초 뒤에는 신선 기간(60초) 안이라 서버에 묻지 않고 캐시 사본을 곧바로 쓴다."
            : "At age 20s (within 60s), the entry is fresh and served straight from cache without asking.",
        },
        {
          state: { mode: "revalidate", step: "stale-ask" },
          caption: ko
            ? "65초가 지나 상했으면 버리지 않고 If-None-Match 에 ETag 를 붙여 서버에 다시 묻는다."
            : "At age 65s (stale), the cache keeps the copy and sends GET with If-None-Match.",
        },
        {
          state: { mode: "revalidate", step: "reply-304" },
          caption: ko
            ? "바뀐 게 없으면 서버는 본문 없는 304 를 보내고, 캐시는 헤더를 고친 뒤 저장 본문을 쓴다."
            : "If unchanged, the server answers 304 with no body; the cache updates headers and reuses its copy.",
        },
        {
          state: { mode: "revalidate", step: "client-304" },
          caption: ko
            ? "캐시가 없는 curl 은 304 를 받아도 본문도 파일도 만들지 않아 사본 보관은 쓰는 쪽 몫이다."
            : "curl keeps no cache: on a 304 it writes no body and no file, so keeping the copy is up to the caller.",
        },
      ],
    },
    {
      label: ko ? "약한 ETag, 지시어" : "Weak ETag & CC",
      frames: [
        {
          state: { mode: "directives", step: "strong-weak" },
          caption: ko
            ? '강한 태그 "1" 은 바이트가 같아야 하고, W/ 가 붙은 약한 태그는 압축본 등 동등 표현을 허용한다.'
            : 'Strong "1" requires byte identity; weak W/"1" allows equivalent forms like gzipped output.',
        },
        {
          state: { mode: "directives", step: "weak-match" },
          caption: ko
            ? 'If-None-Match 는 약한 비교로 W/"v1" 과 "v1" 이 같고 GET 은 304 다.'
            : 'If-None-Match uses weak comparison: W/"v1" matches "v1", giving 304 on GET and 412 on PUT.',
        },
        {
          state: { mode: "directives", step: "no-cache" },
          caption: ko
            ? "Cache-Control: no-cache 는 저장을 허용하되, 다시 쓸 때마다 먼저 서버에 확인해야 한다."
            : "Cache-Control: no-cache allows storing, but requires server validation before every reuse.",
        },
        {
          state: { mode: "directives", step: "no-store" },
          caption: ko
            ? "저장 자체를 막는 쪽은 no-store 로, 요청과 응답 어느 쪽도 캐시에 남기면 안 된다."
            : "The directive that forbids storing anything at all is no-store (neither request nor response).",
        },
      ],
    },
  ];
}

export function describe(s: CacheState): string {
  return `${s.mode}:${s.step}`;
}
