"use client";

// ICMP 오류 속도 제한 장면 (NET-010): 6개 토큰 버킷과 icmp_ratemask 6168 / 예외.
import {
  Block,
  Card,
  Cross,
  Device,
  Gauge,
  Pill,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type IcmpRateState } from "./frames";

export function IcmpRateLimitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "ICMP 속도 제한: 토큰 버킷과 예외" : "ICMP rate limiting: token bucket and exemptions"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: IcmpRateState, v) => {
        if (s.mode === "bucket") {
          const a: Point = v.pick({ x: 200, y: 112 }, { x: 82, y: 66 });
          const b: Point = v.pick({ x: 760, y: 112 }, { x: 318, y: 66 });
          const dsz = v.pick(68, 42);
          const off = v.pick(46, 28);

          const isFull = s.step === "full";
          const isBurst = s.step === "burst";
          const isDrop = s.step === "drop";
          const isRefill = s.step === "refill";
          const isOff = s.step === "off";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "설정" : "Sysctl",
              value: isOff
                ? "icmp_ratelimit = 0 (no limit)"
                : "icmp_ratelimit = 1000 ms · burst x6",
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
              tone: isDrop ? "danger" : isBurst ? "focus" : isOff ? "done" : "active",
            },
          ];

          return (
            <>
              <Wire
                key="w-a-b"
                from={
                  isBurst || isDrop || isOff ? { x: b.x - off, y: b.y } : { x: a.x + off, y: a.y }
                }
                to={
                  isBurst || isDrop || isOff ? { x: a.x + off, y: a.y } : { x: b.x - off, y: b.y }
                }
                tone={isDrop ? "danger" : isOff ? "done" : isBurst ? "focus" : "active"}
                active={isBurst || isOff}
                arrow={isBurst || isDrop || isOff}
                broken={isDrop}
                dim={isFull || isRefill}
              />

              <Device
                key="dev-a"
                kind="pc"
                x={a.x}
                y={a.y}
                size={dsz}
                label="A (.1.10)"
                labelSize={v.pick(17, 12.5)}
                tone={isOff ? "done" : "active"}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="B (.3.10)"
                labelSize={v.pick(17, 12.5)}
                tone={isDrop ? "danger" : isOff ? "done" : "teal"}
                lift={isBurst || isDrop || isOff}
              />

              {isDrop ? (
                <Cross key="x-rate" x={v.pick(480, 200)} y={v.pick(112, 66)} r={v.pick(18, 12)} />
              ) : null}

              <Block
                key="pkt-rate"
                x={v.pick(480, 200)}
                y={v.pick(210, 148)}
                w={v.pick(364, 304)}
                h={v.pick(52, 42)}
                depth={v.pick(7, 4)}
                tone={isDrop ? "danger" : isBurst ? "focus" : isOff ? "done" : "active"}
                lift={!isFull}
                label={
                  isFull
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
                            : "Limit off -> all 20 sent"
                }
                sub={
                  isFull
                    ? "inet_getpeer (-60s init)"
                    : isBurst
                      ? "UDP 40000 ~ 40005 -> 6 replies"
                      : isDrop
                        ? "UDP 40006 ~ 40019 -> suppressed"
                        : isRefill
                          ? "3.5 s pause -> tokens refilled"
                          : "icmp_ratelimit = 0"
                }
                mono
                size={v.pick(15.5, 12)}
              />

              <Gauge
                key="tok-gauge"
                x={v.pick(480, 200)}
                y={v.pick(304, 244)}
                w={v.pick(700, 336)}
                h={v.pick(22, 16)}
                value={s.tokens / 6}
                tone={isDrop ? "danger" : isOff ? "done" : isRefill ? "active" : "teal"}
                label={
                  isOff
                    ? ko
                      ? "토큰 버킷 비활성 (무제한)"
                      : "Token bucket bypassed (unlimited)"
                    : ko
                      ? `상대 A 용 토큰 버킷: ${s.tokens} / 6`
                      : `Token bucket for peer A: ${s.tokens} / 6`
                }
                size={v.pick(16, 12.5)}
              />

              <Card
                key="card-rate"
                x={v.pick(480, 200)}
                y={v.pick(412, 356)}
                w={v.pick(700, 356)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "닫힌 UDP 포트 20개 실험 (B 커널)" : "20 closed UDP ports lab (B kernel)"
                }
                rows={rows}
              />
            </>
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
            value: ko
              ? "Echo Reply -> 마스크(0x1818) 밖, 제한 안 함"
              : "Echo Reply -> not in 0x1818, unlimited",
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
          <>
            <Block
              key="b-mask"
              x={v.pick(274, 110)}
              y={v.pick(124, 72)}
              w={v.pick(364, 168)}
              h={v.pick(74, 54)}
              depth={v.pick(8, 5)}
              tone={isLim ? "danger" : isMask ? "focus" : "idle"}
              lift={isMask || isLim}
              label={v.narrow ? (ko ? "마스크 6168" : "Mask 6168") : "icmp_ratemask = 6168"}
              sub={v.narrow ? "3, 4, 11, 12" : "0x1818 -> types 3, 4, 11, 12"}
              mono
              size={v.pick(17, 12.5)}
            />
            <Block
              key="b-ex"
              x={v.pick(686, 290)}
              y={v.pick(124, 72)}
              w={v.pick(364, 168)}
              h={v.pick(74, 54)}
              depth={v.pick(8, 5)}
              tone={isEcho ? "done" : isFrag ? "teal" : "idle"}
              lift={isEcho || isFrag}
              label={
                v.narrow
                  ? ko
                    ? "제한 예외"
                    : "Exempt"
                  : ko
                    ? "속도 제한 예외"
                    : "Rate-limit exemptions"
              }
              sub={v.narrow ? "Echo 0, Frag 3/4" : "Echo Reply (0) · Frag Needed (3/4)"}
              mono
              size={v.pick(17, 12.5)}
            />

            <Card
              key="card-mask"
              x={v.pick(480, 200)}
              y={v.pick(298, 224)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "유형별 속도 제한 적용 여부" : "Per-type rate-limit decision"}
              rows={rows}
            />

            <Pill
              key="pill-mask"
              x={v.pick(480, 200)}
              y={v.pick(438, 366)}
              text={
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
              size={v.pick(16, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
