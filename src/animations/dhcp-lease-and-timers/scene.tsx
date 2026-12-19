"use client";

// DHCP 임대와 타이머 장면 (NET-015): T1 유니캐스트 갱신, 서버 A 장애 시 T2 브로드캐스트 재바인딩.
import {
  Block,
  Card,
  Cross,
  Device,
  Gauge,
  Say,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DhcpLeaseState } from "./frames";

function cardRows(s: DhcpLeaseState, ko: boolean): readonly CardRow[] {
  switch (s.step) {
    case "bound":
      return [
        { name: ko ? "상태" : "State", value: "BOUND (192.0.2.100)", tone: "done" },
        { name: ko ? "요청" : "Packet", value: ko ? "대기 중 (T1 까지 유지)" : "Idle until T1" },
      ];
    case "t1-req":
      return [
        { name: ko ? "상태" : "State", value: "RENEWING (T1 = 50%)", tone: "active" },
        {
          name: ko ? "패킷" : "Msg",
          value: ko
            ? "REQUEST 유니캐스트 -> A · ciaddr=.100"
            : "REQUEST unicast -> A · ciaddr=.100",
          tone: "active",
        },
      ];
    case "t1-ack":
      return [
        { name: ko ? "상태" : "State", value: "RENEWING -> BOUND", tone: "done" },
        { name: ko ? "패킷" : "Msg", value: "ACK (A -> .100 · Opt 51=3600s)", tone: "done" },
      ];
    case "extended":
      return [
        { name: ko ? "상태" : "State", value: "BOUND (192.0.2.100)", tone: "done" },
        {
          name: ko ? "타이머" : "Timers",
          value: ko ? "새 3600초 시작 (T1·T2 뒤로 밀림)" : "Fresh 3600s (T1 & T2 shifted)",
          tone: "done",
        },
      ];
    case "down":
      return [
        { name: ko ? "상태" : "State", value: "BOUND (192.0.2.100)", tone: "focus" },
        {
          name: ko ? "서버 A" : "Srv A",
          value: ko ? "중단됨 · 남은 임대 동안 통신 유지" : "Down · PC keeps using IP",
          tone: "danger",
        },
      ];
    case "t1-retry":
      return [
        { name: ko ? "상태" : "State", value: "RENEWING (T1 ~ T2)", tone: "focus" },
        {
          name: ko ? "패킷" : "Msg",
          value: ko
            ? "REQUEST 유니캐스트 재시도 (남은 시간 절반)"
            : "REQUEST unicast retries (half left)",
          tone: "danger",
        },
      ];
    case "t2-bcast":
      return [
        { name: ko ? "상태" : "State", value: "REBINDING (T2 = 87.5%)", tone: "focus" },
        {
          name: ko ? "패킷" : "Msg",
          value: ko ? "REQUEST 브로드캐스트 · ciaddr=.100" : "REQUEST broadcast · ciaddr=.100",
          tone: "focus",
        },
      ];
    case "b-ack":
      return [
        { name: ko ? "상태" : "State", value: "BOUND (192.0.2.100)", tone: "done" },
        {
          name: ko ? "패킷" : "Msg",
          value: ko ? "ACK: 서버 B 가 연장 확정 (같은 IP)" : "ACK: server B extends same IP",
          tone: "done",
        },
      ];
    case "expire":
      return [
        {
          name: ko ? "상태" : "State",
          value: ko ? "INIT (주소 지워짐)" : "INIT (IP dropped)",
          tone: "danger",
        },
        {
          name: ko ? "패킷" : "Msg",
          value: "DISCOVER 0.0.0.0 -> 255.255.255.255",
          tone: "danger",
        },
      ];
  }
}

export function DhcpLeaseAndTimersScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "DHCP 임대 타이머 T1 과 T2" : "DHCP lease timers T1 and T2"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DhcpLeaseState, v) => {
        const pc: Point = v.pick({ x: 180, y: 122 }, { x: 74, y: 76 });
        const srvA: Point = v.pick({ x: 480, y: 122 }, { x: 200, y: 76 });
        const srvB: Point = v.pick({ x: 780, y: 122 }, { x: 326, y: 76 });
        const dsz = v.pick(70, 44);
        const off = v.pick(46, 28);
        const topArc = v.pick(56, 26);

        const aDown = s.mode === "t2";
        const aReq = s.step === "t1-req" || s.step === "t1-retry";
        const aAck = s.step === "t1-ack";
        const bReq = s.step === "t2-bcast";
        const bAck = s.step === "b-ack";
        const isExpire = s.step === "expire";

        const gaugeTone = isExpire
          ? "danger"
          : s.step === "t2-bcast" || s.step === "t1-retry"
            ? "focus"
            : s.step === "t1-req"
              ? "active"
              : "done";

        const gw = v.pick(720, 336);
        const gx = v.pick(480, 200);
        const gy = v.pick(316, 250);
        const gl = gx - gw / 2;
        const gr = gx + gw / 2;

        const pkt = (() => {
          switch (s.step) {
            case "t1-req":
              return {
                x: v.pick(330, 137),
                tone: "active" as const,
                label: "REQUEST (T1)",
                sub: v.narrow ? "unicast -> A" : "unicast -> A · ciaddr=.100",
              };
            case "t1-ack":
              return {
                x: v.pick(330, 137),
                tone: "done" as const,
                label: "ACK (3600s)",
                sub: v.narrow ? "A -> .100" : "server A -> 192.0.2.100",
              };
            case "t1-retry":
              return {
                x: v.pick(330, 137),
                tone: "danger" as const,
                label: ko ? "REQUEST 무응답" : "REQUEST timeout",
                sub: v.narrow ? "no reply" : "unicast -> A (down)",
              };
            case "t2-bcast":
              return {
                x: v.pick(480, 200),
                tone: "focus" as const,
                label: "REQUEST (T2)",
                sub: v.narrow ? "255.255.255.255" : "broadcast · ciaddr=.100",
              };
            case "b-ack":
              return {
                x: v.pick(630, 263),
                tone: "done" as const,
                label: "ACK (3600s)",
                sub: v.narrow ? "B -> .100" : "server B -> 192.0.2.100",
              };
            case "expire":
              return {
                x: v.pick(480, 200),
                tone: "danger" as const,
                label: "DISCOVER",
                sub: v.narrow ? "0.0.0.0 -> all" : "0.0.0.0 -> 255.255.255.255",
              };
            default:
              return null;
          }
        })();

        return (
          <>
            <Wire
              key="w-pc-a"
              from={aAck ? { x: srvA.x - off, y: srvA.y } : { x: pc.x + off, y: pc.y }}
              to={aAck ? { x: pc.x + off, y: pc.y } : { x: srvA.x - off, y: srvA.y }}
              tone={s.step === "t1-retry" ? "danger" : aAck ? "done" : aReq ? "active" : "idle"}
              active={aReq || aAck}
              arrow={aReq || aAck}
              broken={aDown}
              dim={bReq || bAck}
            />
            <Wire
              key="w-pc-b"
              from={
                bAck
                  ? { x: srvB.x, y: srvB.y - v.pick(42, 26) }
                  : { x: pc.x, y: pc.y - v.pick(42, 26) }
              }
              to={
                bAck
                  ? { x: pc.x, y: pc.y - v.pick(42, 26) }
                  : { x: srvB.x, y: srvB.y - v.pick(42, 26) }
              }
              bend={
                bAck
                  ? [
                      { x: srvB.x, y: topArc },
                      { x: pc.x, y: topArc },
                    ]
                  : [
                      { x: pc.x, y: topArc },
                      { x: srvB.x, y: topArc },
                    ]
              }
              tone={bAck ? "done" : bReq ? "focus" : isExpire ? "danger" : "idle"}
              active={bReq || bAck || isExpire}
              arrow={bReq || bAck || isExpire}
              dim={!bReq && !bAck && !isExpire}
            />

            <Device
              key="dev-pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={dsz}
              label={ko ? "내 PC" : "My PC"}
              labelSize={v.pick(17, 13)}
              tone={
                isExpire
                  ? "danger"
                  : bReq || s.step === "t1-retry"
                    ? "focus"
                    : aReq
                      ? "active"
                      : "done"
              }
              lift={aReq || bReq || isExpire}
            />
            <Device
              key="dev-a"
              kind="server"
              x={srvA.x}
              y={srvA.y}
              size={dsz}
              label={ko ? "서버 A" : "Server A"}
              labelSize={v.pick(17, 13)}
              tone={aDown ? "danger" : aAck ? "done" : "teal"}
              dim={aDown}
              lift={aAck}
            />
            {aDown ? <Cross key="x-a" x={srvA.x} y={srvA.y} r={v.pick(18, 12)} /> : null}
            <Device
              key="dev-b"
              kind="server"
              x={srvB.x}
              y={srvB.y}
              size={dsz}
              label={ko ? "서버 B" : "Server B"}
              labelSize={v.pick(17, 13)}
              tone={bAck ? "done" : bReq ? "focus" : "idle"}
              dim={s.mode === "t1" || s.step === "down" || s.step === "t1-retry"}
              lift={bAck}
            />

            {pkt ? (
              <Block
                key="pkt"
                x={pkt.x}
                y={v.pick(222, 160)}
                w={v.pick(260, 178)}
                h={v.pick(50, 40)}
                depth={v.pick(7, 4)}
                tone={pkt.tone}
                lift
                label={pkt.label}
                sub={pkt.sub}
                mono
                size={v.pick(15.5, 12)}
              />
            ) : null}

            <Gauge
              key="lease-gauge"
              x={gx}
              y={gy}
              w={gw}
              h={v.pick(22, 16)}
              value={s.gauge}
              tone={gaugeTone}
              label={ko ? `임대 시간 진행: ${s.elapsed}` : `Lease elapsed: ${s.elapsed}`}
              size={v.pick(16, 12.5)}
            />

            <Say
              key="m-0"
              x={gl}
              y={gy + v.pick(28, 22)}
              text="0s"
              size={v.pick(15, 12)}
              mono
              anchor="start"
              dim
            />
            <Say
              key="m-t1"
              x={gl + gw * 0.5}
              y={gy + v.pick(28, 22)}
              text="T1 50%"
              size={v.pick(15, 12)}
              mono
              tone={s.step === "t1-req" || s.step === "t1-retry" ? "active" : undefined}
            />
            <Say
              key="m-t2"
              x={gl + gw * 0.875 - v.pick(18, 10)}
              y={gy + v.pick(28, 22)}
              text={v.narrow ? "T2" : "T2 87.5%"}
              size={v.pick(15, 12)}
              mono
              tone={s.step === "t2-bcast" ? "focus" : undefined}
            />
            <Say
              key="m-end"
              x={gr}
              y={gy + v.pick(28, 22)}
              text={v.narrow ? (ko ? "끝" : "End") : "3600s"}
              size={v.pick(15, 12)}
              mono
              anchor="end"
              tone={isExpire ? "danger" : undefined}
            />

            <Card
              key="lease-card"
              x={v.pick(480, 200)}
              y={v.pick(428, 368)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "클라이언트 상태와 REQUEST 모양" : "Client state and REQUEST shape"}
              rows={cardRows(s, ko)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
