"use client";

// 경로 MTU 발견 장면 (NET-010): MTU 1400 병목, Frag Needed(3/4), 경로 캐시, sendmsg 거절, 1400B 통과.
import {
  Block,
  Card,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type IcmpPmtudState } from "./frames";

function pmtudRows(s: IcmpPmtudState, ko: boolean): readonly CardRow[] {
  const cached = s.step !== "send1500" && s.step !== "frag";
  return [
    {
      name: ko ? "명령" : "Cmd",
      value:
        s.step === "send1400" || s.step === "reply1400"
          ? "ping -M do -s 1372 (1400 B, DF=1)"
          : "ping -M do -s 1472 (1500 B, DF=1)",
      tone: s.step === "send1400" ? "active" : s.step === "reply1400" ? "done" : undefined,
    },
    {
      name: ko ? "캐시" : "PMTU",
      value: cached
        ? ko
          ? "mtu 1400 (expires 600s · ip route get)"
          : "mtu 1400 (expires 600 s in route cache)"
        : ko
          ? "없음 (첫 링크 MTU 1500 가정)"
          : "None (assumes first-hop MTU 1500)",
      tone: s.step === "cache" ? "focus" : cached ? "teal" : undefined,
    },
    {
      name: ko ? "결과" : "Result",
      value:
        s.step === "send1500"
          ? ko
            ? "R1 으로 전송 중..."
            : "In flight to R1..."
          : s.step === "frag"
            ? "Frag Needed (3/4, mtu=1400, TTL=64)"
            : s.step === "cache"
              ? "From 10.0.1.1 Frag needed (mtu = 1400)"
              : s.step === "refuse"
                ? "ping: sendmsg: Message too large"
                : s.step === "send1400"
                  ? ko
                    ? "1400B 링크 통과 -> B 도착"
                    : "Fits 1400 link -> reaches B"
                  : "1380 bytes from 10.0.3.10: ttl=62",
      tone:
        s.step === "frag" || s.step === "refuse"
          ? "danger"
          : s.step === "cache"
            ? "focus"
            : s.step === "reply1400"
              ? "done"
              : "active",
    },
  ];
}

export function IcmpPmtudScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "경로 MTU 발견: DF 와 Frag Needed" : "Path MTU Discovery: DF and Frag Needed"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: IcmpPmtudState, v) => {
        const a: Point = v.pick({ x: 135, y: 122 }, { x: 52, y: 74 });
        const r1: Point = v.pick({ x: 365, y: 122 }, { x: 150, y: 74 });
        const r2: Point = v.pick({ x: 595, y: 122 }, { x: 250, y: 74 });
        const b: Point = v.pick({ x: 825, y: 122 }, { x: 348, y: 74 });
        const dsz = v.pick(62, 38);
        const off = v.pick(40, 24);
        const mtuY = v.pick(74, 34);

        const isS15 = s.step === "send1500";
        const isFrag = s.step === "frag";
        const isCache = s.step === "cache";
        const isRef = s.step === "refuse";
        const isS14 = s.step === "send1400";
        const isRep = s.step === "reply1400";
        const returning = isFrag || isCache || isRep;

        return (
          <>
            <Say
              key="m-1"
              x={(a.x + r1.x) / 2}
              y={mtuY}
              text="1500"
              size={v.pick(15, 12)}
              mono
              dim
            />
            <Say
              key="m-2"
              x={(r1.x + r2.x) / 2}
              y={mtuY}
              text={v.narrow ? "MTU 1400" : "MTU 1400"}
              size={v.pick(15, 12)}
              mono
              tone={isFrag ? "danger" : "focus"}
            />
            <Say
              key="m-3"
              x={(r2.x + b.x) / 2}
              y={mtuY}
              text="1500"
              size={v.pick(15, 12)}
              mono
              dim
            />

            <Wire
              key="w-a-r1"
              from={returning ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
              to={returning ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
              tone={
                isRep ? "done" : isFrag || isCache ? "danger" : isS15 || isS14 ? "active" : "idle"
              }
              active={isS15 || isFrag || isCache || isS14 || isRep}
              arrow={isS15 || isFrag || isCache || isS14 || isRep}
              dim={isRef}
            />
            <Wire
              key="w-r1-r2"
              from={isRep ? { x: r2.x - off, y: r2.y } : { x: r1.x + off, y: r1.y }}
              to={isRep ? { x: r1.x + off, y: r1.y } : { x: r2.x - off, y: r2.y }}
              tone={isRep ? "done" : isS14 ? "active" : isFrag ? "danger" : "focus"}
              active={isS14 || isRep}
              arrow={isS14 || isRep}
              broken={isFrag}
              dim={isCache || isRef}
            />
            <Wire
              key="w-r2-b"
              from={isRep ? { x: b.x - off, y: b.y } : { x: r2.x + off, y: r2.y }}
              to={isRep ? { x: r2.x + off, y: r2.y } : { x: b.x - off, y: b.y }}
              tone={isRep ? "done" : isS14 ? "active" : "idle"}
              active={isS14 || isRep}
              arrow={isS14 || isRep}
              dim={!isS14 && !isRep}
            />

            <Device
              key="dev-a"
              kind="pc"
              x={a.x}
              y={a.y}
              size={dsz}
              label="A (.1.10)"
              labelSize={v.pick(16, 12)}
              tone={isRef ? "danger" : isCache ? "focus" : isRep ? "done" : "active"}
              lift={isCache || isRef || isRep}
            />
            <Device
              key="dev-r1"
              kind="router"
              x={r1.x}
              y={r1.y}
              size={dsz}
              label="R1 (.1.1)"
              labelSize={v.pick(16, 12)}
              tone={isFrag ? "danger" : "teal"}
              lift={isFrag}
            />
            <Device
              key="dev-r2"
              kind="router"
              x={r2.x}
              y={r2.y}
              size={dsz}
              label="R2"
              labelSize={v.pick(16, 12)}
              tone={isS14 || isRep ? "teal" : "idle"}
              dim={!isS14 && !isRep}
            />
            <Device
              key="dev-b"
              kind="server"
              x={b.x}
              y={b.y}
              size={dsz}
              label="B (.3.10)"
              labelSize={v.pick(16, 12)}
              tone={isRep ? "done" : isS14 ? "active" : "idle"}
              lift={isRep}
              dim={!isS14 && !isRep}
            />

            {isFrag ? <Cross key="x-r1" x={r1.x} y={r1.y} r={v.pick(16, 11)} /> : null}
            {isRef ? <Cross key="x-a" x={a.x} y={a.y} r={v.pick(16, 11)} /> : null}

            <Block
              key="pkt-pmtu"
              x={v.narrow ? 200 : isS15 || isFrag ? 310 : isCache || isRef ? 240 : 540}
              y={v.pick(232, 158)}
              w={v.pick(352, 308)}
              h={v.pick(54, 42)}
              depth={v.pick(7, 4)}
              tone={isFrag || isRef ? "danger" : isCache ? "focus" : isRep ? "done" : "active"}
              lift
              label={
                isS15
                  ? "Echo 1500 B (DF=1)"
                  : isFrag
                    ? "Frag Needed (3, 4 · mtu=1400)"
                    : isCache
                      ? ko
                        ? "경로 캐시 저장: mtu 1400"
                        : "Route cache: mtu 1400"
                      : isRef
                        ? ko
                          ? "송신 전 거절 (1500 > 1400)"
                          : "Local refuse (1500 > 1400)"
                        : isS14
                          ? "Echo 1400 B (DF=1)"
                          : "Echo Reply 1400 B (ttl=62)"
              }
              sub={
                isS15
                  ? "1472 + 8 + 20 = 1500 B"
                  : isFrag
                    ? "576 B · 0x0578 · quoted TTL=64"
                    : isCache
                      ? "net.ipv4.route.mtu_expires = 600"
                      : isRef
                        ? "sendmsg: Message too large"
                        : isS14
                          ? "1372 + 8 + 20 = 1400 B"
                          : "B -> R2 -> R1 -> A"
              }
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-pmtu"
              x={v.pick(480, 200)}
              y={v.pick(388, 322)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "A 의 경로 MTU 발견과 커널 캐시" : "Path MTU Discovery and kernel cache"}
              rows={pmtudRows(s, ko)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
