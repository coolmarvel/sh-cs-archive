// 자바와 JVM DNS 캐시 (NET-007): DNS TTL 5초 vs JVM 캐시 30초, 실패 캐시 10초와 보안 속성.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type JvmTtlStep = "fetch" | "dns-change" | "stale-hit" | "jvm-expire" | "refresh";
export type NegPropStep = "fail" | "still-fail" | "recovered" | "set-prop";

export type JavaDnsState =
  | {
      mode: "ttl";
      step: JvmTtlStep;
      elapsed: number;
      dnsIp: string;
      jvmIp: string;
      jvmTtl: number;
    }
  | {
      mode: "negative";
      step: NegPropStep;
      elapsed: number;
      negTtl: number;
    };

export function scenarios(locale: Locale): Scenario<JavaDnsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("30초 캐시", "30s JVM cache"),
      frames: [
        {
          state: {
            mode: "ttl",
            step: "fetch",
            elapsed: 0,
            dnsIp: "203.0.113.80",
            jvmIp: "203.0.113.80",
            jvmTtl: 30,
          },
          caption: say(
            "t=0초에 DNS(TTL 5초)에서 .80 을 받아 오지만 OpenJDK 는 30초 캐시한다.",
            "At t = 0s, InetAddress gets .80 (DNS TTL 5s) and OpenJDK caches it for 30s.",
          ),
        },
        {
          state: {
            mode: "ttl",
            step: "dns-change",
            elapsed: 10,
            dnsIp: "203.0.113.99",
            jvmIp: "203.0.113.80",
            jvmTtl: 20,
          },
          caption: say(
            "10초 뒤 DNS 가 .99 로 바뀌고 5초 TTL 도 지났지만 JVM 은 아직 20초 남았다.",
            "At t = 10s, DNS updates to .99 and the 5s record TTL passed, yet JVM keeps .80.",
          ),
        },
        {
          state: {
            mode: "ttl",
            step: "stale-hit",
            elapsed: 20,
            dnsIp: "203.0.113.99",
            jvmIp: "203.0.113.80",
            jvmTtl: 10,
          },
          caption: say(
            "20초에 getByName 을 다시 불러도 DNS 에 묻지 않고 옛 주소 .80 을 돌려준다.",
            "At t = 20s, another getByName still returns .80 from the JVM cache (10s left).",
          ),
        },
        {
          state: {
            mode: "ttl",
            step: "jvm-expire",
            elapsed: 30,
            dnsIp: "203.0.113.99",
            jvmIp: "203.0.113.80",
            jvmTtl: 0,
          },
          caption: say(
            "30초가 지나 JVM 캐시가 0초가 되어 비로소 만료된다.",
            "At t = 30s, the JVM cache entry finally expires at 0s remaining.",
          ),
        },
        {
          state: {
            mode: "ttl",
            step: "refresh",
            elapsed: 30,
            dnsIp: "203.0.113.99",
            jvmIp: "203.0.113.99",
            jvmTtl: 30,
          },
          caption: say(
            "다음 호출이 DNS 에 다시 물어 새 주소 .99 를 받아 오고 새 30초를 시작한다.",
            "The next lookup queries DNS again, picks up .99, and starts a new 30s timer.",
          ),
        },
      ],
    },
    {
      label: say("실패·보안 속성", "Negative & prop"),
      frames: [
        {
          state: { mode: "negative", step: "fail", elapsed: 0, negTtl: 10 },
          caption: say(
            "이름 풀이가 실패하면 UnknownHostException 이 나고 10초 동안 실패를 캐시한다.",
            "A failed lookup throws UnknownHostException and caches the failure for 10s.",
          ),
        },
        {
          state: { mode: "negative", step: "still-fail", elapsed: 4, negTtl: 6 },
          caption: say(
            "4초 뒤 DNS 가 복구돼도 실패 캐시가 6초 남아 JVM 은 계속 예외를 던진다.",
            "At t = 4s DNS recovers, yet JVM still throws UnknownHostException for 6s more.",
          ),
        },
        {
          state: { mode: "negative", step: "recovered", elapsed: 10, negTtl: 0 },
          caption: say(
            "10초가 지나 실패 캐시가 끝나야 다시 조회해 정상 주소를 받아 온다.",
            "At t = 10s the negative cache expires and the next lookup succeeds.",
          ),
        },
        {
          state: { mode: "negative", step: "set-prop", elapsed: 10, negTtl: 0 },
          caption: say(
            "보안 속성이라 -D 대신 java.security 나 Security.setProperty 를 쓴다.",
            "These are security properties: use java.security or Security.setProperty, not -D.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: JavaDnsState): string {
  if (s.mode === "ttl") {
    return `JVM DNS cache ${s.step} at t=${s.elapsed}s (DNS=${s.dnsIp}, JVM=${s.jvmIp}, ttl=${s.jvmTtl}s)`;
  }
  return `JVM negative cache ${s.step} at t=${s.elapsed}s (negTtl=${s.negTtl}s)`;
}
