// TTL 과 캐시 (NET-007): 캐시 안에서 줄어드는 TTL, 위임 NS 캐시, 레코드 변경 시 전파 지연.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type TtlStep = "stored" | "hit" | "skip-root" | "expired" | "refetch";
export type PropStep = "before" | "updated" | "split" | "converged";

export type TtlCacheState =
  | {
      mode: "ttl";
      step: TtlStep;
      elapsed: number;
      wwwTtl: number | null;
      nsTtl: number;
    }
  | {
      mode: "propagation";
      step: PropStep;
      authIp: string;
      resAIp: string;
      resATtl: number;
      resBIp: string | null;
      resBTtl: number;
    };

export function scenarios(locale: Locale): Scenario<TtlCacheState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("TTL 과 캐시", "TTL and cache"),
      frames: [
        {
          state: { mode: "ttl", step: "stored", elapsed: 0, wwwTtl: 300, nsTtl: 172800 },
          caption: say(
            "t=0초에 리졸버가 A(TTL 300) 와 NS(TTL 172800) 를 캐시에 넣는다.",
            "At t = 0s, the resolver caches the A record (TTL 300) and the NS (TTL 172800).",
          ),
        },
        {
          state: { mode: "ttl", step: "hit", elapsed: 120, wwwTtl: 180, nsTtl: 172680 },
          caption: say(
            "120초 뒤 같은 질의는 바깥에 묻지 않고 남은 TTL 180 으로 답한다.",
            "At t = 120s, the same lookup hits the cache and returns remaining TTL 180.",
          ),
        },
        {
          state: { mode: "ttl", step: "skip-root", elapsed: 120, wwwTtl: 180, nsTtl: 172680 },
          caption: say(
            "같은 영역의 다른 이름은 캐시된 NS 로 루트를 건너뛰어 ns1 에 묻는다.",
            "Another name under example.com uses the cached NS and skips root and com.",
          ),
        },
        {
          state: { mode: "ttl", step: "expired", elapsed: 300, wwwTtl: null, nsTtl: 172500 },
          caption: say(
            "300초가 지나 A 레코드의 TTL 이 0 이 되어 캐시에서 비워진다.",
            "At t = 300s, the A record expires and leaves the cache while NS stays.",
          ),
        },
        {
          state: { mode: "ttl", step: "refetch", elapsed: 300, wwwTtl: 300, nsTtl: 172500 },
          caption: say(
            "다음 질의는 캐시된 NS 로 곧장 ns1 에 다시 물어 새 TTL 300 을 채운다.",
            "The next query fetches a fresh A record straight from ns1 with TTL 300.",
          ),
        },
      ],
    },
    {
      label: say("전파 지연", "Update lag"),
      frames: [
        {
          state: {
            mode: "propagation",
            step: "before",
            authIp: "203.0.113.80",
            resAIp: "203.0.113.80",
            resATtl: 180,
            resBIp: null,
            resBTtl: 0,
          },
          caption: say(
            "리졸버 A 는 옛 값 .80 을 180초 남기고 들고 있고, B 는 캐시가 비었다.",
            "Resolver A already holds .80 with 180s left; Resolver B has an empty cache.",
          ),
        },
        {
          state: {
            mode: "propagation",
            step: "updated",
            authIp: "203.0.113.99",
            resAIp: "203.0.113.80",
            resATtl: 180,
            resBIp: null,
            resBTtl: 0,
          },
          caption: say(
            "권한 서버가 www.example.com 의 주소를 .80 에서 .99 로 바꾼다.",
            "The authoritative server updates www.example.com from .80 to .99.",
          ),
        },
        {
          state: {
            mode: "propagation",
            step: "split",
            authIp: "203.0.113.99",
            resAIp: "203.0.113.80",
            resATtl: 180,
            resBIp: "203.0.113.99",
            resBTtl: 300,
          },
          caption: say(
            "리졸버 B 는 새 값 .99 를 받아 오지만, A 는 남은 TTL 동안 .80 을 준다.",
            "Resolver B fetches .99, while Resolver A keeps serving stale .80 for 180s.",
          ),
        },
        {
          state: {
            mode: "propagation",
            step: "converged",
            authIp: "203.0.113.99",
            resAIp: "203.0.113.99",
            resATtl: 300,
            resBIp: "203.0.113.99",
            resBTtl: 120,
          },
          caption: say(
            "리졸버 A 의 TTL 이 0 이 되어 새로 물은 뒤에야 둘 다 .99 를 답한다.",
            "Only after Resolver A's TTL hits zero do both resolvers return .99.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: TtlCacheState): string {
  if (s.mode === "ttl") {
    return `TTL cache ${s.step} at t=${s.elapsed}s (www TTL=${s.wwwTtl ?? "expired"})`;
  }
  return `DNS update propagation ${s.step}: auth=${s.authIp}, A=${s.resAIp}, B=${s.resBIp ?? "empty"}`;
}
