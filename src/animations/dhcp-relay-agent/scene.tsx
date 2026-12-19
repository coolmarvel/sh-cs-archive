"use client";

// DHCP 릴레이 에이전트 장면 (NET-015): 서브넷 B -> 릴레이(giaddr) -> 서브넷 A 중앙 서버.
import {
  Block,
  Card,
  Device,
  ScenePlayer,
  Wire,
  Zone,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DhcpRelayState } from "./frames";

function headerRows(s: DhcpRelayState, ko: boolean): readonly CardRow[] {
  switch (s.step) {
    case "bcast":
      return [
        { name: "giaddr", value: "0.0.0.0", tone: "active" },
        { name: "hops", value: "0 (LAN broadcast)" },
        { name: ko ? "전송" : "Link", value: "0.0.0.0:68 -> 255.255.255.255:67", tone: "active" },
      ];
    case "relay-req":
      return [
        { name: "giaddr", value: "198.51.100.1 (relay IF)", tone: "focus" },
        { name: "hops", value: "1 (0 -> 1)", tone: "focus" },
        {
          name: ko ? "전송" : "Link",
          value: "198.51.100.1 -> 192.0.2.2:67 (unicast)",
          tone: "focus",
        },
      ];
    case "pick":
      return [
        { name: "giaddr", value: "198.51.100.1 -> Subnet B pool", tone: "teal" },
        { name: "yiaddr", value: "198.51.100.53", tone: "teal" },
        { name: "Opt 54", value: "192.0.2.2 (central server)", tone: "teal" },
      ];
    case "relay-rep":
      return [
        { name: "giaddr", value: "198.51.100.1 (reply target)", tone: "done" },
        { name: "yiaddr", value: "198.51.100.53", tone: "done" },
        { name: "Opt 54", value: "192.0.2.2 (not relay IP!)", tone: "done" },
      ];
    case "deliver":
      return [
        { name: ko ? "PC IP" : "PC IP", value: "198.51.100.53 / 24 (BOUND)", tone: "done" },
        { name: ko ? "출처" : "From", value: ko ? "릴레이가 전달" : "Delivered by relay" },
        { name: "Opt 54", value: "192.0.2.2 (server ID)", tone: "done" },
      ];
  }
}

export function DhcpRelayAgentScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "DHCP 릴레이 에이전트와 giaddr" : "DHCP relay agent and giaddr"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DhcpRelayState, v) => {
        const pc: Point = v.pick({ x: 184, y: 158 }, { x: 76, y: 112 });
        const relay: Point = v.pick({ x: 480, y: 158 }, { x: 200, y: 112 });
        const srv: Point = v.pick({ x: 776, y: 158 }, { x: 324, y: 112 });
        const dsz = v.pick(66, 40);
        const off = v.pick(44, 26);

        const isBcast = s.step === "bcast";
        const isReq = s.step === "relay-req";
        const isPick = s.step === "pick";
        const isRep = s.step === "relay-rep";
        const isDel = s.step === "deliver";

        return (
          <>
            <Zone
              key="z-b"
              x={v.pick(216, 86)}
              y={v.pick(150, 106)}
              w={v.pick(296, 134)}
              h={v.pick(176, 122)}
              label={
                v.narrow
                  ? "198.51.100/24"
                  : ko
                    ? "서브넷 B · 198.51.100.0/24"
                    : "Subnet B · 198.51.100.0/24"
              }
              tone={isBcast || isDel ? "active" : "idle"}
              on={isBcast || isDel}
              size={v.pick(16, 12)}
            />
            <Zone
              key="z-a"
              x={v.pick(744, 314)}
              y={v.pick(150, 106)}
              w={v.pick(296, 134)}
              h={v.pick(176, 122)}
              label={
                v.narrow
                  ? "192.0.2.0/24"
                  : ko
                    ? "서브넷 A · 192.0.2.0/24"
                    : "Subnet A · 192.0.2.0/24"
              }
              tone={isReq || isPick || isRep ? "teal" : "idle"}
              on={isReq || isPick || isRep}
              size={v.pick(16, 12)}
            />

            <Wire
              key="w-p-r"
              from={isDel ? { x: relay.x - off, y: relay.y } : { x: pc.x + off, y: pc.y }}
              to={isDel ? { x: pc.x + off, y: pc.y } : { x: relay.x - off, y: relay.y }}
              tone={isDel ? "done" : isBcast ? "active" : "idle"}
              active={isBcast || isDel}
              arrow={isBcast || isDel}
              dim={isReq || isPick || isRep}
            />
            <Wire
              key="w-r-s"
              from={isRep ? { x: srv.x - off, y: srv.y } : { x: relay.x + off, y: relay.y }}
              to={isRep ? { x: relay.x + off, y: relay.y } : { x: srv.x - off, y: srv.y }}
              tone={isRep ? "done" : isReq ? "focus" : isPick ? "teal" : "idle"}
              active={isReq || isRep}
              arrow={isReq || isRep}
              dim={isBcast || isDel}
            />

            <Device
              key="dev-pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={dsz}
              label={ko ? "내 PC" : "My PC"}
              labelSize={v.pick(16.5, 12)}
              tone={isDel ? "done" : isBcast ? "active" : "idle"}
              lift={isBcast || isDel}
            />
            <Device
              key="dev-relay"
              kind="router"
              x={relay.x}
              y={relay.y}
              size={dsz}
              label={ko ? "릴레이 (.1)" : "Relay (.1)"}
              labelSize={v.pick(16.5, 12)}
              tone={isReq ? "focus" : isDel ? "done" : "teal"}
              lift={isReq || isDel}
            />
            <Device
              key="dev-srv"
              kind="server"
              x={srv.x}
              y={srv.y}
              size={dsz}
              label={ko ? "중앙 서버 (.2)" : "Server (.2)"}
              labelSize={v.pick(16.5, 12)}
              tone={isRep ? "done" : isPick ? "teal" : "idle"}
              lift={isPick || isRep}
            />

            <Block
              key="pkt-relay"
              x={v.narrow ? 200 : isBcast || isDel ? 332 : isReq || isRep ? 628 : 744}
              y={v.pick(286, 206)}
              w={v.pick(316, 208)}
              h={v.pick(54, 42)}
              depth={v.pick(7, 4)}
              tone={isDel || isRep ? "done" : isReq ? "focus" : isPick ? "teal" : "active"}
              lift
              label={
                isBcast
                  ? "DISCOVER (broadcast)"
                  : isReq
                    ? "DISCOVER (unicast)"
                    : isPick
                      ? ko
                        ? "서브넷 B 풀 선택"
                        : "Pick Subnet B pool"
                      : isRep
                        ? "OFFER / ACK -> .1"
                        : ko
                          ? "OFFER / ACK 전달"
                          : "Deliver to PC"
              }
              sub={
                isBcast
                  ? "giaddr=0.0.0.0 · hops=0"
                  : isReq
                    ? "giaddr=198.51.100.1 · hops=1"
                    : isPick
                      ? "yiaddr=198.51.100.53"
                      : isRep
                        ? "dst=198.51.100.1 · 54=.2"
                        : "PC gets 198.51.100.53"
              }
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-relay"
              x={v.pick(480, 200)}
              y={v.pick(412, 336)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "단계별 릴레이 헤더와 응답 경로" : "Relay header fields and reply path"}
              rows={headerRows(s, ko)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
