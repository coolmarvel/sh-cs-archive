"use client";

// 사설 주소와 공인 주소 (NET-008): 같은 주소를 쓰는 두 집, 인터넷, 서버. 공유기는 이야기 가운데에 생긴다.
import { Card, Cross, Device, Say, ScenePlayer, Wire, Zone, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PC_IP, PUBLIC_IP, describe, scenarios, type HomeId, type Place } from "./frames";

export function PrivateAddressesScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 주소를 쓰는 두 집: 답장의 길" : "Two homes, one address: the way back"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const p = s.packet;
        const homes: { id: HomeId; name: string; zone: Point; pc: Point; router: Point }[] = [
          {
            id: "ours",
            name: ko ? "우리 집" : "Our home",
            zone: v.pick({ x: 235, y: 151 }, { x: 106, y: 353 }),
            pc: v.pick({ x: 145, y: 170 }, { x: 106, y: 388 }),
            router: v.pick({ x: 315, y: 178 }, { x: 106, y: 306 }),
          },
          {
            id: "next",
            name: ko ? "옆집" : "Next door",
            zone: v.pick({ x: 235, y: 389 }, { x: 294, y: 353 }),
            pc: v.pick({ x: 145, y: 408 }, { x: 294, y: 388 }),
            router: v.pick({ x: 315, y: 416 }, { x: 294, y: 306 }),
          },
        ];
        const net = v.pick({ x: 565, y: 275 }, { x: 132, y: 146 });
        const server = v.pick({ x: 810, y: 270 }, { x: 132, y: 52 });
        const cardAt: Record<Place, Point> = {
          pc: v.pick({ x: 190, y: 103 }, { x: 106, y: 228 }),
          router: v.pick({ x: 276, y: 103 }, { x: 106, y: 228 }),
          net: v.pick({ x: 565, y: 178 }, { x: 282, y: 144 }),
          server: v.pick({ x: 775, y: 178 }, { x: 278, y: 52 }),
        };
        // 카드가 지나는 길. 선을 따라 가도록 장비의 자리를 거친다
        const ours = homes[0];
        const wayOut = [ours.router, net];
        const via = !p
          ? undefined
          : p.kind === "request" && p.at === "server" && !s.routers
            ? [ours.pc, ...wayOut, cardAt.server]
            : p.kind === "request" && p.at === "server"
              ? [cardAt.router, net, cardAt.server]
              : p.kind === "reply" && p.at === "router"
                ? [cardAt.server, net, cardAt.router]
                : undefined;
        const moving = p?.kind === "request" ? p.at === "server" : p?.at === "router";
        return (
          <>
            {homes.map((h) => (
              <Zone
                key={`zone-${h.id}`}
                x={h.zone.x}
                y={h.zone.y}
                w={v.pick(340, 178)}
                h={v.pick(222, 184)}
                label={v.narrow ? undefined : h.name}
                size={v.pick(18, 14)}
                tone={s.lost ? "danger" : "active"}
                on={
                  s.lost || (h.id === "ours" && p !== null && p.at !== "server" && p.at !== "net")
                }
              />
            ))}
            {homes.flatMap((h) => {
              const mine = h.id === "ours";
              const tone = s.lost ? "danger" : "active";
              // 좁은 쪽은 위아래로 흐르므로 공유기의 주소 글자를 비켜 그 아래에서 잇는다
              const line = { x: h.router.x, y: v.pick(h.pc.y + 4, h.router.y) };
              const below = { x: h.router.x, y: h.router.y + 43 };
              return [
                <Wire
                  key={`lan-${h.id}`}
                  from={{ x: h.pc.x, y: h.pc.y + v.pick(4, 0) }}
                  to={v.narrow && s.routers ? below : line}
                  tone={tone}
                  active={
                    mine &&
                    (p?.kind === "request"
                      ? !s.routers || (p.at === "router" && !p.changed)
                      : p?.at === "pc")
                  }
                  broken={s.lost}
                />,
                <Wire
                  key={`wan-${h.id}`}
                  from={line}
                  to={net}
                  tone={tone}
                  active={mine && moving}
                  broken={s.lost}
                />,
              ];
            })}
            <Wire from={net} to={server} active={moving || p?.at === "net"} />
            {homes.map((h) => (
              <Device
                key={`pc-${h.id}`}
                kind="pc"
                x={h.pc.x}
                y={h.pc.y}
                size={v.pick(76, 54)}
                label={PC_IP}
                labelSize={v.pick(18, 13)}
                mono
                tone={s.lost ? "danger" : h.id === "ours" && p?.at === "pc" ? "done" : "active"}
                lift={s.lost || (h.id === "ours" && p?.at === "pc")}
              />
            ))}
            {s.routers
              ? homes.map((h) => (
                  <Device
                    key={`router-${h.id}`}
                    kind="router"
                    x={h.router.x}
                    y={h.router.y}
                    size={v.pick(82, 56)}
                    label={PUBLIC_IP[h.id]}
                    labelSize={v.pick(18, 13)}
                    mono
                    tone={h.id === "ours" ? "focus" : "violet"}
                    lift={p === null || (h.id === "ours" && p.at === "router")}
                  />
                ))
              : null}
            <Device
              kind="cloud"
              x={net.x}
              y={net.y}
              size={v.pick(168, 88)}
              label={v.narrow ? undefined : ko ? "인터넷" : "Internet"}
              labelSize={v.pick(20, 14)}
              lift={s.lost}
              tone={s.lost ? "danger" : "active"}
            />
            <Device
              kind="server"
              x={server.x}
              y={server.y}
              size={v.pick(104, 56)}
              label={v.narrow ? undefined : ko ? "서버" : "Server"}
              labelSize={v.pick(20, 14)}
              tone={p?.at === "server" ? "active" : "idle"}
              lift={p?.at === "server"}
            />
            {v.narrow ? (
              <>
                <Say
                  key="n-server"
                  x={88}
                  y={52}
                  text={ko ? "서버" : "Server"}
                  size={14}
                  anchor="end"
                />
                <Say
                  key="n-net"
                  x={80}
                  y={148}
                  text={ko ? "인터넷" : "Internet"}
                  size={14}
                  anchor="end"
                />
                <Say
                  key="n-ours"
                  x={28}
                  y={273}
                  text={homes[0].name}
                  size={ko ? 14 : 12.5}
                  anchor="start"
                  dim
                />
                <Say
                  key="n-next"
                  x={372}
                  y={273}
                  text={homes[1].name}
                  size={ko ? 14 : 12.5}
                  anchor="end"
                  dim
                />
              </>
            ) : null}
            {p ? (
              <Card
                key={`${p.kind}-${s.routers}`}
                tone={p.kind === "request" ? "active" : "teal"}
                x={cardAt[p.at].x}
                y={cardAt[p.at].y}
                w={v.pick(236, 170)}
                size={v.pick(19, 13.5)}
                from={p.kind === "request" ? ours.pc : server}
                via={via}
                rows={[
                  {
                    name: p.kind === "request" ? (ko ? "출발" : "From") : ko ? "도착" : "To",
                    value: p.home,
                    tone: p.changed ? "focus" : undefined,
                  },
                ]}
              />
            ) : null}
            {s.lost ? (
              <Cross
                x={cardAt.net.x + v.pick(118, 82)}
                y={cardAt.net.y - v.pick(22, 16)}
                r={v.pick(18, 13)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
