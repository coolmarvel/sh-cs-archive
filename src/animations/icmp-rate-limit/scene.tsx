"use client";

// ICMP 오류 속도 제한 장면 (NET-010): 6개 토큰 버킷과 icmp_ratemask 6168 / 예외.
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type IcmpRateState } from "./frames";

export default scene(
  { ko: "ICMP 속도 제한: 토큰 버킷과 예외", en: "ICMP rate limiting: token bucket and exemptions" },
  { scenarios, describe },
  (s: IcmpRateState, v, ko) => {
    if (s.mode === "bucket") {
      const isFull = s.step === "full";
      const isBurst = s.step === "burst";
      const isDrop = s.step === "drop";
      const isRefill = s.step === "refill";
      const isOff = s.step === "off";
      const color = isDrop ? "danger" : isBurst ? "focus" : isOff ? "done" : "active";

      const rows: readonly CardRow[] = [
        {
          name: ko ? "설정" : "Sysctl",
          value: isOff ? "icmp_ratelimit = 0 (no limit)" : "icmp_ratelimit = 1000 ms, burst x6",
          tone: isOff ? "done" : "teal",
        },
        {
          name: ko ? "결과" : "Sent",
          value: isFull
            ? ko
              ? "대기 중 (토큰 6개 가득)"
              : "Idle (6 tokens ready)"
            : isBurst
              ? ko
                ? "포트 40000 ~ 40005: 6개 회신"
                : "Ports 40000..40005: 6 sent"
              : isDrop
                ? ko
                  ? "14개 억제 (IcmpOutRateLimitHost 14)"
                  : "14 dropped (IcmpOutRateLimitHost 14)"
                : isRefill
                  ? ko
                    ? "3.5초 뒤 재전송 시 5개 회신"
                    : "After ~3.5 s pause: 5 sent"
                  : ko
                    ? "닫힌 포트 20개 모두 회신 (20 / 20)"
                    : "All 20 replies sent (20 / 20)",
          tone: color,
        },
      ];

      return (
        <Lineup
          items={[
            { id: "a", kind: "pc", label: "A (.1.10)", tone: isOff ? "done" : "active" },
            {
              id: "b",
              kind: "server",
              label: "B (.3.10)",
              tone: isDrop ? "danger" : isOff ? "done" : "teal",
              lift: isBurst || isDrop || isOff,
            },
          ]}
          roads={[
            {
              ...(isBurst || isDrop || isOff ? { from: "b", to: "a" } : { from: "a", to: "b" }),
              tone: color,
              active: isBurst || isOff,
              blocked: isDrop,
              dim: isFull || isRefill,
            },
          ]}
          parcel={{
            at: ["a", "b"],
            by: "b",
            tone: color,
            label: isFull
              ? ko
                ? "새 상대 A: 버킷 가득 (6 / 6)"
                : "New peer A: bucket full (6 / 6)"
              : isBurst
                ? ko
                  ? "Port Unreachable 6개 즉시 전송"
                  : "6 Port Unreachables sent"
                : isDrop
                  ? ko
                    ? "토큰 고갈 -> 14개 억제"
                    : "Bucket empty -> 14 dropped"
                  : isRefill
                    ? ko
                      ? "1초당 1개 토큰 재충전"
                      : "Refilling +1 token / sec"
                    : ko
                      ? "제한 해제 -> 20개 전부 전송"
                      : "Limit off -> all 20 sent",
            sub: isFull
              ? "inet_getpeer (-60s init)"
              : isBurst
                ? "UDP 40000 ~ 40005 -> 6 replies"
                : isDrop
                  ? "UDP 40006 ~ 40019 -> suppressed"
                  : isRefill
                    ? "3.5 s pause -> tokens refilled"
                    : "icmp_ratelimit = 0",
          }}
          level={{
            value: s.tokens / 6,
            tone: isDrop ? "danger" : isOff ? "done" : isRefill ? "active" : "teal",
            label: isOff
              ? ko
                ? "토큰 버킷 비활성 (무제한)"
                : "Token bucket bypassed (unlimited)"
              : ko
                ? `상대 A 용 토큰 버킷: ${s.tokens} / 6`
                : `Token bucket for peer A: ${s.tokens} / 6`,
          }}
          cards={[
            {
              id: "lab",
              title: ko ? "닫힌 UDP 포트 20개 실험 (B 커널)" : "20 closed UDP ports lab (B kernel)",
              rows,
            },
          ]}
        />
      );
    }

    // Mask & exemptions scenario
    const isMask = s.step === "m-mask";
    const isLim = s.step === "m-lim";
    const isEcho = s.step === "m-echo";
    const isFrag = s.step === "m-frag";

    const rows: readonly CardRow[] = [
      {
        name: "3, 11",
        value: ko
          ? "Port Unreach / Time Exceed -> 제한됨"
          : "Port Unreach / Time Exceed -> limited",
        tone: isLim ? "danger" : isMask ? "focus" : undefined,
      },
      {
        name: "Type 0",
        value: ko ? "Echo Reply -> 마스크 밖, 제한 안 함" : "Echo Reply -> not limited",
        tone: isEcho ? "done" : undefined,
      },
      {
        name: "3 / 4",
        value: ko
          ? "Frag Needed -> icmp.c 예외 (PMTUD 보호)"
          : "Frag Needed -> icmp.c PMTUD exemption",
        tone: isFrag ? "teal" : undefined,
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "mask",
            label: v.narrow ? (ko ? "마스크 6168" : "Mask 6168") : "icmp_ratemask = 6168",
            sub: v.narrow ? "3, 4, 11, 12" : "0x1818 -> types 3, 4, 11, 12",
            tone: isLim ? "danger" : isMask ? "focus" : "idle",
            lift: isMask || isLim,
          },
          {
            id: "ex",
            label: v.narrow
              ? ko
                ? "제한 예외"
                : "Exempt"
              : ko
                ? "속도 제한 예외"
                : "Rate-limit exemptions",
            sub: v.narrow ? "Echo 0, Frag 3/4" : "Echo Reply (0), Frag Needed (3/4)",
            tone: isEcho ? "done" : isFrag ? "teal" : "idle",
            lift: isEcho || isFrag,
          },
        ]}
        cards={[
          {
            id: "mask",
            title: ko ? "유형별 속도 제한 적용 여부" : "Per-type rate-limit decision",
            rows,
          },
        ]}
        verdict={
          isFrag
            ? v.narrow
              ? ko
                ? "PMTU 발견은 제한 예외"
                : "PMTUD is never throttled"
              : ko
                ? "커널 icmp.c 주석: Don't limit PMTU discovery"
                : "Kernel icmp.c comment: Don't limit PMTU discovery"
            : v.narrow
              ? ko
                ? "IPv6(RFC 4443): 오류 제한 필수"
                : "IPv6 (RFC 4443): MUST limit"
              : ko
                ? "IPv4(RFC 1812) 는 권고(SHOULD), IPv6(RFC 4443) 는 필수(MUST)"
                : "IPv4 (RFC 1812) SHOULD limit; IPv6 (RFC 4443) MUST limit errors"
        }
        tone={isFrag ? "teal" : isEcho ? "done" : isLim ? "danger" : "focus"}
      />
    );
  },
);
