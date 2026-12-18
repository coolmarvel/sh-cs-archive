// 없다는 답도 캐시한다 (NET-007): NXDOMAIN 부정 캐시와 SOA TTL 규칙, 그리고 빈 답 구역 셋 가르기.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type NegStep = "ask" | "nx-reply" | "cached" | "re-ask" | "hit-nx";
export type EmptyKind = "all" | "nxdomain" | "nodata" | "referral";

export type NegativeCacheState =
  | {
      mode: "nx";
      step: NegStep;
      elapsed: number;
      cachedTtl: number | null;
    }
  | {
      mode: "compare";
      focus: EmptyKind;
    };

export function scenarios(locale: Locale): Scenario<NegativeCacheState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("부정 캐시", "Negative cache"),
      frames: [
        {
          state: { mode: "nx", step: "ask", elapsed: 0, cachedTtl: null },
          caption: say(
            "오타 wwww.example.com 을 묻자 리졸버가 ns1 에 질의를 보낸다.",
            "The client asks for the typo wwww.example.com and the resolver asks ns1.",
          ),
        },
        {
          state: { mode: "nx", step: "nx-reply", elapsed: 0, cachedTtl: null },
          caption: say(
            "ns1 이 NXDOMAIN 과 min(3600, 900) = 900 인 SOA 를 돌려준다.",
            "ns1 replies NXDOMAIN with an SOA whose TTL is min(3600, 900) = 900.",
          ),
        },
        {
          state: { mode: "nx", step: "cached", elapsed: 0, cachedTtl: 900 },
          caption: say(
            "리졸버가 (wwww.example.com, IN) 열쇠로 900초 부정 캐시를 저장한다.",
            "The resolver caches NXDOMAIN under (wwww.example.com, IN) for 900s.",
          ),
        },
        {
          state: { mode: "nx", step: "re-ask", elapsed: 30, cachedTtl: 870 },
          caption: say(
            "30초 뒤 같은 오타를 다시 묻지만 바깥 권한 서버에는 묻지 않는다.",
            "30 seconds later the same typo is asked again; ns1 is not contacted.",
          ),
        },
        {
          state: { mode: "nx", step: "hit-nx", elapsed: 30, cachedTtl: 870 },
          caption: say(
            "리졸버가 캐시에서 SOA TTL 을 870 으로 줄여 NXDOMAIN 을 답한다.",
            "The resolver answers from cache with NXDOMAIN and SOA TTL reduced to 870.",
          ),
        },
      ],
    },
    {
      label: say("셋 가르기", "Three replies"),
      frames: [
        {
          state: { mode: "compare", focus: "all" },
          caption: say(
            "NXDOMAIN, NODATA, 위임 안내는 모두 답 구역이 비어 있다.",
            "NXDOMAIN, NODATA, and referrals all arrive with an empty Answer section.",
          ),
        },
        {
          state: { mode: "compare", focus: "nxdomain" },
          caption: say(
            "RCODE 3 과 SOA 가 오면 NXDOMAIN: 그 이름 자체가 아예 없다.",
            "RCODE 3 with SOA means NXDOMAIN: the name does not exist for any type.",
          ),
        },
        {
          state: { mode: "compare", focus: "nodata" },
          caption: say(
            "RCODE 0 과 SOA 가 오면 NODATA: 이름은 있고 물은 종류만 없다.",
            "RCODE 0 with SOA means NODATA: the name exists, only that type is missing.",
          ),
        },
        {
          state: { mode: "compare", focus: "referral" },
          caption: say(
            "RCODE 0 에 권한 구역이 NS 뿐이면 다음 서버를 가리키는 위임 안내다.",
            "RCODE 0 with only NS in Authority is a referral to the next zone's servers.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: NegativeCacheState): string {
  if (s.mode === "nx") {
    return `Negative cache ${s.step} at t=${s.elapsed}s (cached TTL=${s.cachedTtl ?? "none"})`;
  }
  return `Empty-Answer comparison: ${s.focus}`;
}
