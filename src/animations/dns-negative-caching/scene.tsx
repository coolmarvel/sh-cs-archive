"use client";

// 없다는 답도 캐시한다 (NET-007): NXDOMAIN 부정 캐시와 빈 답 구역(NXDOMAIN / NODATA / 위임 안내) 구별.
import { Cards, Lineup, scene, type Tone } from "@/components/stage";
import { describe, scenarios, type NegativeCacheState } from "./frames";

export default scene(
  { ko: "부정 캐시와 빈 답 구역 판별", en: "Negative caching and empty-Answer replies" },
  { scenarios, describe },
  (s: NegativeCacheState, v, ko) => {
    if (s.mode === "nx") {
      const isAsk = s.step === "ask";
      const isNx = s.step === "nx-reply";
      const isCached = s.step === "cached";
      const isReAsk = s.step === "re-ask";
      const isHit = s.step === "hit-nx";
      /** 답이 내 PC 로 돌아오는 단계 */
      const back = isCached || isHit;
      const far = isAsk || isNx;
      const asks = isAsk || isReAsk;
      const color: Tone = asks ? "active" : "danger";
      return (
        <Lineup
          items={[
            {
              id: "pc",
              kind: "pc",
              label: ko ? "내 PC" : "My PC",
              tone: far ? "idle" : color,
              lift: !far,
            },
            {
              id: "resolver",
              kind: "server",
              label: ko ? "재귀 리졸버" : "Resolver",
              tone: back ? "danger" : "teal",
              lift: true,
            },
            {
              id: "ns1",
              kind: "server",
              label: "ns1.example.com",
              tone: far ? color : "idle",
              lift: far,
            },
          ]}
          roads={[
            {
              ...(back ? { from: "resolver", to: "pc" } : { from: "pc", to: "resolver" }),
              tone: far ? "idle" : color,
              active: !far,
              dim: far,
            },
            {
              ...(isNx ? { from: "ns1", to: "resolver" } : { from: "resolver", to: "ns1" }),
              tone: far ? color : "idle",
              active: far,
              dim: isReAsk || isHit,
            },
          ]}
          parcel={{
            at: far ? ["resolver", "ns1"] : ["pc", "resolver"],
            by: isNx ? "ns1" : isReAsk ? "pc" : "resolver",
            tone: color,
            label: asks
              ? "wwww.example.com A"
              : isNx
                ? "RCODE 3 (NXDOMAIN)"
                : `NXDOMAIN, SOA ${s.cachedTtl}`,
            sub: isAsk
              ? ko
                ? "질의 (오타)"
                : "Query (typo)"
              : isNx
                ? "Authority: SOA, TTL 900"
                : isCached
                  ? ko
                    ? "캐시에 저장 후 응답"
                    : "Cached and returned"
                  : isReAsk
                    ? ko
                      ? "30초 뒤 다시 질의"
                      : "Asked again at t=30s"
                    : ko
                      ? "부정 캐시 적중"
                      : "Negative cache hit",
          }}
          cards={[
            {
              id: "rule",
              title: ko ? "부정 캐시 TTL 규칙 (RFC 2308)" : "Negative TTL rule (RFC 2308)",
              rows: [
                { name: "SOA TTL", value: "3600s" },
                { name: "SOA MIN", value: "900s", tone: isNx ? "focus" : undefined },
                {
                  name: ko ? "작은 값" : "Smaller",
                  value: "min(3600, 900) = 900s",
                  tone: isNx || isCached ? "danger" : undefined,
                },
              ],
            },
            {
              id: "cache",
              title: ko ? "리졸버 부정 캐시" : "Resolver negative cache",
              lift: back,
              rows: [
                {
                  name: ko ? "열쇠" : "Key",
                  value: s.cachedTtl === null ? "-" : "(wwww.example.com, IN)",
                },
                { name: ko ? "응답" : "Reply", value: s.cachedTtl === null ? "-" : "NXDOMAIN" },
                {
                  name: "TTL",
                  value: s.cachedTtl === null ? "-" : `${s.cachedTtl}s`,
                  tone: isHit ? "danger" : isCached ? "focus" : undefined,
                },
              ],
            },
          ]}
          tone={s.elapsed > 0 ? "focus" : "idle"}
          verdict={ko ? `경과 시간 t = ${s.elapsed}초` : `Elapsed t = ${s.elapsed}s`}
        />
      );
    }

    // 답 구역이 빈 응답 셋. 눈여겨볼 것만 켠다
    const f = s.focus;
    const key = ko ? "열쇠" : "Key";
    const kinds = [
      {
        id: "nxdomain",
        title: "NXDOMAIN",
        tone: "danger",
        rcode: "3 (NXDOMAIN)",
        authority: "SOA",
        last: { name: key, value: ko ? "(이름, IN)" : "(name, IN)" },
        verdict: ko
          ? "NXDOMAIN: 이름 자체가 없음, 열쇠 (이름, IN)"
          : "NXDOMAIN: name does not exist, key (name, IN)",
      },
      {
        id: "nodata",
        title: "NODATA",
        tone: "focus",
        rcode: "0 (NOERROR)",
        authority: "SOA (SOA+NS)",
        last: { name: key, value: ko ? "(이름, 종류, IN)" : "(name, type, IN)" },
        verdict: ko
          ? "NODATA: 이름은 있고 종류만 없음, 열쇠 (이름, 종류, IN)"
          : "NODATA: name exists, type missing, key (name, type, IN)",
      },
      {
        id: "referral",
        title: ko ? "위임 안내 (Referral)" : "Referral",
        tone: "teal",
        rcode: "0 (NOERROR)",
        authority: ko ? "NS 만 있음" : "NS only",
        last: {
          name: ko ? "뜻" : "Next",
          value: ko ? "다음 서버로" : "Ask next zone",
          mono: false,
        },
        verdict: ko
          ? "위임 안내: 부정 응답 아님, 다음 서버로 이동"
          : "Referral: not negative, ask the delegated server",
      },
    ] as const;
    const picked = kinds.find(({ id }) => id === f);
    return (
      <Cards
        cards={kinds.map(({ id, title, tone, rcode, authority, last }) => ({
          id,
          title,
          lift: id === f,
          dim: !!picked && id !== f,
          rows: [
            { name: "RCODE", value: rcode, tone: id === f ? tone : undefined },
            { name: "Answer", value: ko ? "비어 있음" : "Empty", mono: false },
            { name: "Authority", value: authority, tone: id === f ? tone : undefined },
            last,
          ],
        }))}
        tone={picked?.tone ?? "idle"}
        verdict={
          picked?.verdict ??
          (ko
            ? "셋 다 Answer 가 비어 있다 -> RCODE 와 Authority 를 본다"
            : "All three have empty Answer -> inspect RCODE and Authority")
        }
      />
    );
  },
);
