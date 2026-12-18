"use client";

// 자바와 JVM DNS 캐시 (NET-007): DNS TTL 5초 vs OpenJDK 30초 캐시, 실패 캐시 10초와 보안 속성.
import { Block, Cross, Gauge, Pill, ScenePlayer, Wire, Zone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type JavaDnsState } from "./frames";

export function JavaDnsCacheScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "JVM 이름 캐시와 보안 속성" : "JVM name cache and security properties"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: JavaDnsState, v) => {
        if (s.mode === "ttl") {
          const isFetch = s.step === "fetch";
          const isChange = s.step === "dns-change";
          const isStale = s.step === "stale-hit";
          const isExpire = s.step === "jvm-expire";
          const isRefresh = s.step === "refresh";
          const queryDns = isFetch || isRefresh;
          const mismatch = s.dnsIp !== s.jvmIp;

          return (
            <>
              <Pill
                key="clock"
                x={v.pick(480, 200)}
                y={v.pick(66, 28)}
                text={ko ? `경과 시간 t = ${s.elapsed}초` : `Elapsed t = ${s.elapsed}s`}
                tone={isExpire ? "danger" : isRefresh ? "done" : "idle"}
                size={v.pick(17, 12.5)}
              />

              <Wire
                key="w-dns"
                from={v.pick({ x: 544, y: 292 }, { x: 200, y: 178 })}
                to={v.pick({ x: 462, y: 292 }, { x: 200, y: 214 })}
                tone={isRefresh ? "done" : isFetch ? "active" : "idle"}
                active={queryDns}
                arrow={queryDns}
                dim={!queryDns}
              />

              <Zone
                key="z-dns"
                x={v.pick(720, 200)}
                y={v.pick(292, 118)}
                w={v.pick(348, 356)}
                h={v.pick(304, 116)}
                label={ko ? "DNS 권한 서버 (TTL 5초)" : "DNS auth server (TTL 5s)"}
                tone={isChange || isRefresh ? "done" : "active"}
                on={isChange || isRefresh}
                size={v.pick(17, 13)}
              />

              <Block
                key="b-dns"
                x={v.pick(720, 200)}
                y={v.pick(246, 128)}
                w={v.pick(288, 324)}
                h={v.pick(72, 52)}
                depth={v.pick(9, 5)}
                tone={s.dnsIp === "203.0.113.99" ? "done" : "active"}
                lift={isChange || isRefresh}
                label={s.dnsIp}
                sub="www.example.com · DNS TTL 5s"
                mono
                size={v.pick(19, 13.5)}
              />

              {v.narrow ? null : (
                <Pill
                  key="dns-note"
                  x={720}
                  y={376}
                  text={
                    isFetch
                      ? ko
                        ? "DNS 레코드 TTL = 5초"
                        : "DNS record TTL = 5s"
                      : isRefresh
                        ? ko
                          ? "JVM 이 다시 조회해 .99 전달"
                          : "JVM queries again -> .99"
                        : ko
                          ? "DNS 는 이미 .99 (5초 TTL 지남)"
                          : "DNS already .99 (5s TTL passed)"
                  }
                  tone={isRefresh ? "done" : isChange ? "focus" : "idle"}
                  size={15.5}
                />
              )}

              <Zone
                key="z-jvm"
                x={v.pick(264, 200)}
                y={v.pick(292, 326)}
                w={v.pick(392, 356)}
                h={v.pick(304, 214)}
                label={ko ? "JVM (OpenJDK 21 · 30초 캐시)" : "JVM (OpenJDK 21 · 30s cache)"}
                tone={isExpire || isStale ? "danger" : isRefresh ? "done" : "active"}
                on={isStale || isExpire || isRefresh}
                size={v.pick(17, 13)}
              />

              <Block
                key="b-jvm"
                x={v.pick(264, 200)}
                y={v.pick(246, 286)}
                w={v.pick(324, 324)}
                h={v.pick(72, 56)}
                depth={v.pick(9, 5)}
                tone={isRefresh ? "done" : mismatch ? "danger" : "active"}
                lift={isStale || isRefresh}
                label={
                  isExpire
                    ? ko
                      ? "만료됨 (다음 호출 대기)"
                      : "Expired (awaiting lookup)"
                    : s.jvmIp
                }
                sub={
                  isStale
                    ? ko
                      ? "getByName -> DNS 무시, 옛 값 반환"
                      : "getByName -> stale hit, no DNS"
                    : isRefresh
                      ? ko
                        ? "새 IP 받아 옴 · 30초 재시작"
                        : "Fetched new IP · 30s reset"
                      : ko
                        ? "InetAddress 캐시 값"
                        : "InetAddress cached IP"
                }
                mono={!isExpire}
                size={v.pick(18, 13.5)}
              />

              <Gauge
                key="g-jvm"
                x={v.pick(264, 200)}
                y={v.pick(378, 384)}
                w={v.pick(312, 304)}
                h={v.pick(22, 18)}
                value={s.jvmTtl / 30}
                tone={isExpire ? "danger" : isRefresh ? "done" : mismatch ? "danger" : "active"}
                label={
                  ko
                    ? `JVM 캐시 남은 시간: ${s.jvmTtl} / 30초`
                    : `JVM cache left: ${s.jvmTtl} / 30s`
                }
                size={v.pick(16, 12.5)}
              />
            </>
          );
        }

        // negative cache & security properties scenario
        const isFail = s.step === "fail";
        const isStill = s.step === "still-fail";
        const isRec = s.step === "recovered";
        const isProp = s.step === "set-prop";

        return (
          <>
            <Zone
              key="z-neg"
              x={v.pick(480, 200)}
              y={v.pick(172, 132)}
              w={v.pick(740, 356)}
              h={v.pick(200, 192)}
              label={
                ko
                  ? `실패 캐시 (networkaddress.cache.negative.ttl = 10초 · t=${s.elapsed}초)`
                  : `Negative cache (negative.ttl = 10s · t=${s.elapsed}s)`
              }
              tone={isRec ? "done" : isFail || isStill ? "danger" : "idle"}
              on={isFail || isStill || isRec}
              size={v.pick(16, 12)}
            />

            <Block
              key="b-neg"
              x={v.pick(304, 200)}
              y={v.pick(184, 112)}
              w={v.pick(328, 320)}
              h={v.pick(74, 54)}
              depth={v.pick(9, 5)}
              tone={isRec || isProp ? "done" : "danger"}
              lift={isFail || isStill || isRec}
              label={isRec || isProp ? "203.0.113.80" : "UnknownHostException"}
              sub={
                isFail
                  ? ko
                    ? "조회 실패 -> 실패 결과 캐시"
                    : "Lookup failed -> cached failure"
                  : isStill
                    ? ko
                      ? "DNS 복구됐지만 JVM 이 계속 예외"
                      : "DNS recovered, JVM still throws"
                    : ko
                      ? "10초 만료 후 재조회 성공"
                      : "Succeeded after 10s expiry"
              }
              mono
              size={v.pick(17, 13)}
            />

            <Gauge
              key="g-neg"
              x={v.pick(664, 200)}
              y={v.pick(192, 198)}
              w={v.pick(296, 300)}
              h={v.pick(22, 16)}
              value={s.negTtl / 10}
              tone={s.negTtl > 0 ? "danger" : "done"}
              label={
                s.negTtl > 0
                  ? ko
                    ? `실패 캐시 남음: ${s.negTtl} / 10초`
                    : `Negative cache left: ${s.negTtl} / 10s`
                  : ko
                    ? "실패 캐시 만료 (0초)"
                    : "Negative cache expired (0s)"
              }
              size={v.pick(16, 12.5)}
            />

            {v.narrow ? null : <Cross key="x-dashd" x={86} y={384} r={16} />}

            <Block
              key="b-dashd"
              x={v.pick(296, 200)}
              y={v.pick(384, 294)}
              w={v.pick(344, 344)}
              h={v.pick(80, 58)}
              depth={v.pick(8, 5)}
              tone="danger"
              lift={isProp}
              dim={!isProp}
              label="-Dnetworkaddress.cache.ttl=5"
              sub={ko ? "시스템 속성 -> 보안 속성에 적용 안 됨" : "System property -> ignored"}
              mono
              size={v.pick(16, 12.5)}
            />

            <Block
              key="b-sec"
              x={v.pick(680, 200)}
              y={v.pick(384, 382)}
              w={v.pick(344, 344)}
              h={v.pick(80, 58)}
              depth={v.pick(8, 5)}
              tone="done"
              lift={isProp}
              dim={!isProp}
              label="Security.setProperty(...)"
              sub={
                ko ? "첫 조회 전 호출 / java.security 파일" : "Before 1st lookup / java.security"
              }
              mono
              size={v.pick(16, 12.5)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
