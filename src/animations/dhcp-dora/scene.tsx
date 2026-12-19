"use client";

// 네 메시지: 주소 받기 (NET-015): DISCOVER, OFFER, REQUEST, ACK 흐름과 브로드캐스트 범위.
import { Block, Card, Device, ScenePlayer, Wire, type Point, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DoraState } from "./frames";

function packetView(
  step: DoraState["step"],
  ko: boolean,
): { label: string; sub: string; tone: Tone; broadcast: boolean; fromServer: boolean } | null {
  switch (step) {
    case "init":
    case "bound":
      return null;
    case "discover":
      return {
        label: "DISCOVER · xid 0xab863f5c",
        sub: "0.0.0.0:68 -> 255.255.255.255:67",
        tone: "active",
        broadcast: true,
        fromServer: false,
      };
    case "offer":
      return {
        label: "OFFER · yiaddr=192.0.2.100",
        sub: "192.0.2.2:67 -> 192.0.2.100:68",
        tone: "focus",
        broadcast: false,
        fromServer: true,
      };
    case "request":
      return {
        label: "REQUEST · 50=.100 54=.2",
        sub: ko ? "브로드캐스트 (255.255.255.255:67)" : "Broadcast (255.255.255.255:67)",
        tone: "active",
        broadcast: true,
        fromServer: false,
      };
    case "ack":
      return {
        label: "ACK · yiaddr=192.0.2.100",
        sub: ko ? "임대 3600s · 마스크 · GW · DNS" : "Lease 3600s · mask · GW · DNS",
        tone: "done",
        broadcast: false,
        fromServer: true,
      };
  }
}

export function DhcpDoraScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "DHCP 네 메시지 (DORA)" : "DHCP four messages (DORA)"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DoraState, v) => {
        const pc: Point = v.pick({ x: 132, y: 122 }, { x: 70, y: 60 });
        const srv: Point = v.pick({ x: 480, y: 122 }, { x: 200, y: 60 });
        const other: Point = v.pick({ x: 828, y: 122 }, { x: 330, y: 60 });
        const dsz = v.pick(72, 44);
        const off = v.pick(46, 28);

        const pkt = packetView(s.step, ko);
        const isBcast = Boolean(pkt?.broadcast);
        const fromSrv = Boolean(pkt?.fromServer);
        const isBound = s.step === "bound";

        const poolText =
          s.poolState === "free"
            ? ko
              ? "비어 있음 (free)"
              : "free"
            : s.poolState === "offered"
              ? ko
                ? "제안함 (offered)"
                : "offered"
              : ko
                ? "빌려줌 (leased)"
                : "leased";

        return (
          <>
            <Wire
              key="w-pc-srv"
              from={fromSrv ? { x: srv.x - off, y: srv.y } : { x: pc.x + off, y: pc.y }}
              to={fromSrv ? { x: pc.x + off, y: pc.y } : { x: srv.x - off, y: srv.y }}
              tone={pkt ? pkt.tone : isBound ? "done" : "idle"}
              active={Boolean(pkt)}
              arrow={Boolean(pkt)}
            />
            <Wire
              key="w-srv-other"
              from={{ x: srv.x + off, y: srv.y }}
              to={{ x: other.x - off, y: other.y }}
              tone={isBcast ? "active" : "idle"}
              active={isBcast}
              arrow={isBcast}
              dim={!isBcast && s.step !== "init"}
            />

            <Device
              key="dev-pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={dsz}
              label={ko ? "내 PC" : "My PC"}
              labelSize={v.pick(17, 13)}
              tone={isBound ? "done" : pkt && !fromSrv ? "active" : "idle"}
              lift={isBound || Boolean(pkt && !fromSrv)}
            />
            <Device
              key="dev-srv"
              kind="server"
              x={srv.x}
              y={srv.y}
              size={dsz}
              label={
                v.narrow ? (ko ? "서버" : "Server") : ko ? "DHCP 서버 · .2" : "DHCP server · .2"
              }
              labelSize={v.pick(17, 13)}
              tone={s.step === "ack" || isBound ? "done" : s.step === "offer" ? "focus" : "teal"}
              lift={fromSrv}
            />
            <Device
              key="dev-other"
              kind="pc"
              x={other.x}
              y={other.y}
              size={dsz}
              label={ko ? "다른 PC" : "Other PC"}
              labelSize={v.pick(17, 13)}
              tone={isBcast ? "active" : "idle"}
              dim={!isBcast && s.step !== "init"}
            />

            {pkt ? (
              <Block
                key="pkt"
                x={v.pick(isBcast ? 480 : 306, 200)}
                y={v.pick(248, 156)}
                w={v.pick(424, 344)}
                h={v.pick(64, 52)}
                depth={v.pick(9, 5)}
                tone={pkt.tone}
                lift
                label={pkt.label}
                sub={pkt.sub}
                mono
                size={v.pick(18, 13.5)}
                from={fromSrv ? srv : pc}
              />
            ) : null}

            <Card
              key="card-pc"
              x={v.pick(266, 200)}
              y={v.pick(398, 254)}
              w={v.pick(364, 344)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(9, 5)}
              title={ko ? "내 PC 상태 (UDP 68)" : "PC state (UDP 68)"}
              rows={[
                {
                  name: ko ? "상태" : "State",
                  value: s.clientState,
                  tone: isBound ? "done" : s.step === "init" ? undefined : "active",
                },
                {
                  name: "IP",
                  value: s.clientIp,
                  tone: isBound ? "done" : undefined,
                },
                {
                  name: ko ? "설정" : "Config",
                  value: isBound ? (ko ? "/24 · GW .1 · DNS .53" : "/24 · GW .1 · DNS .53") : "-",
                  tone: isBound ? "done" : undefined,
                },
              ]}
            />

            <Card
              key="card-srv"
              x={v.pick(694, 200)}
              y={v.pick(398, 366)}
              w={v.pick(364, 344)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(9, 5)}
              title={ko ? "DHCP 서버 기록 (UDP 67)" : "Server record (UDP 67)"}
              rows={[
                { name: "xid", value: s.step === "init" ? "-" : "0xab863f5c" },
                {
                  name: ".100",
                  value: poolText,
                  tone:
                    s.poolState === "leased"
                      ? "done"
                      : s.poolState === "offered"
                        ? "focus"
                        : undefined,
                },
                {
                  name: ko ? "임대" : "Lease",
                  value: s.poolState === "leased" ? "3600s (T1 1800 / T2 3150)" : "-",
                },
              ]}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
