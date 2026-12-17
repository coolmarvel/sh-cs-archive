"use client";

// NAPT (NET-008): 공유기 안에 PC 마다 길이 하나씩 있고, 길의 양 끝이 안쪽 포트와 바깥 포트다. 패킷은 그 칸을 밟고 지나간다.
// 넓은 쪽은 왼쪽에서 오른쪽으로, 좁은 쪽은 위에서 아래로 흐른다.
import { Block, Cross, Device, Say, ScenePlayer, Wire, Zone, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PC_IP, ROUTER_IP, describe, scenarios, type PcId, type Place } from "./frames";

const IDS: readonly PcId[] = ["A", "B"];

export function NaptPortsScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "NAPT: 같은 포트를 쓴 두 PC 를 가르는 법" : "NAPT: telling two PCs on one port apart"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const pc: Record<PcId, Point> = {
          A: v.pick({ x: 130, y: 212 }, { x: 58, y: 52 }),
          B: v.pick({ x: 130, y: 362 }, { x: 342, y: 52 }),
        };
        const server = v.pick({ x: 836, y: 287 }, { x: 200, y: 392 });
        const spot: Record<PcId, Record<Place, Point>> = {
          A: {
            pc: v.pick({ x: 228, y: 212 }, { x: 76, y: 106 }),
            inner: v.pick({ x: 385, y: 212 }, { x: 98, y: 200 }),
            outer: v.pick({ x: 561, y: 212 }, { x: 98, y: 286 }),
            server: v.pick({ x: 836, y: 180 }, { x: 98, y: 392 }),
          },
          B: {
            pc: v.pick({ x: 228, y: 362 }, { x: 324, y: 106 }),
            inner: v.pick({ x: 385, y: 362 }, { x: 302, y: 200 }),
            outer: v.pick({ x: 561, y: 362 }, { x: 302, y: 286 }),
            server: v.pick({ x: 836, y: 424 }, { x: 302, y: 392 }),
          },
        };
        const tone = (id: PcId) => (id === "A" ? "active" : "violet");
        const slotW = v.pick(126, 108);
        const slotH = v.pick(62, 46);
        return (
          <>
            <Zone
              x={v.pick(473, 200)}
              y={v.pick(262, 238)}
              w={v.pick(372, 368)}
              h={v.pick(344, 208)}
              label={`${ko ? "공유기" : "Router"} ${ROUTER_IP}`}
              size={v.pick(19, 14)}
              on={s.hero !== null}
            />
            <Say
              x={v.pick(385, 200)}
              y={v.pick(150, 200)}
              text={ko ? "안쪽 포트" : "Inside"}
              size={v.pick(17, 13)}
              dim
            />
            <Say
              x={v.pick(561, 200)}
              y={v.pick(150, 286)}
              text={ko ? "바깥 포트" : "Outside"}
              size={v.pick(17, 13)}
              dim
            />
            {IDS.flatMap((id) => {
              const at = s.packets[id]?.at;
              const reply = s.packets[id]?.reply === true;
              const on = s.hero === id;
              return [
                <Wire
                  key={`in-${id}`}
                  from={pc[id]}
                  to={spot[id].inner}
                  tone={tone(id)}
                  active={on && (reply ? at === "pc" : at === "inner")}
                />,
                <Wire
                  key={`mid-${id}`}
                  from={spot[id].inner}
                  to={spot[id].outer}
                  tone={s.clash && on ? "danger" : tone(id)}
                  active={on && (reply ? at === "pc" : at === "outer")}
                />,
                <Wire
                  key={`out-${id}`}
                  from={spot[id].outer}
                  to={server}
                  tone={tone(id)}
                  active={on && (reply ? at === "outer" : at === "server")}
                />,
              ];
            })}
            {IDS.map((id) => (
              <Device
                key={`pc-${id}`}
                kind="pc"
                x={pc[id].x}
                y={pc[id].y}
                size={v.pick(82, 54)}
                label={v.narrow ? undefined : id}
                sub={v.narrow ? undefined : PC_IP[id]}
                labelSize={v.pick(19, 14.5)}
                tone={tone(id)}
                lift={s.hero === id && s.packets[id]?.at === "pc"}
              />
            ))}
            {v.narrow
              ? IDS.flatMap((id) => {
                  const x = pc[id].x + (id === "A" ? 38 : -38);
                  const anchor = id === "A" ? "start" : "end";
                  return [
                    <Say key={`name-${id}`} x={x} y={40} text={id} size={15} anchor={anchor} />,
                    <Say
                      key={`ip-${id}`}
                      x={x}
                      y={60}
                      text={PC_IP[id]}
                      size={12.5}
                      mono
                      dim
                      anchor={anchor}
                    />,
                  ];
                })
              : null}
            <Device
              kind="server"
              x={server.x}
              y={server.y}
              size={v.pick(112, 54)}
              label={ko ? "서버" : "Server"}
              labelSize={v.pick(20, 14)}
              tone={IDS.some((id) => s.packets[id]?.at === "server") ? "active" : "idle"}
            />
            {IDS.flatMap((id) =>
              (["inner", "outer"] as const).map((side) => {
                const row = s.rows[id];
                const other = s.clash && id === "A" && side === "outer";
                // 패킷이 이 칸 위에 있으면 같은 숫자를 두 번 그리지 않는다
                const under = s.packets[id]?.at === side;
                return (
                  <Block
                    key={`${side}-${id}`}
                    x={spot[id][side].x}
                    y={spot[id][side].y}
                    w={slotW}
                    h={slotH}
                    depth={row ? 8 : 0}
                    tone={!row ? "ghost" : other ? "danger" : "dark"}
                    label={
                      row && !under
                        ? String(side === "inner" ? row.inside : row.outside)
                        : undefined
                    }
                    size={v.pick(25, 18)}
                    lift={other || (s.hero === id && s.packets[id]?.at === side)}
                  />
                );
              }),
            )}
            {IDS.map((id) => {
              const p = s.packets[id];
              if (!p) return null;
              const to = spot[id][p.at];
              return (
                <Block
                  key={`packet-${id}`}
                  x={to.x}
                  y={to.y}
                  w={v.pick(96, 72)}
                  h={v.pick(46, 32)}
                  tone={s.clash && id === "B" ? "danger" : tone(id)}
                  label={String(p.port)}
                  size={v.pick(23, 16)}
                  lift={s.hero === id}
                  from={pc[id]}
                  via={
                    p.at === "pc"
                      ? [
                          id === "A" ? spot.A.server : spot.B.outer,
                          ...(id === "A" ? [spot.A.outer] : []),
                          spot[id].inner,
                          to,
                        ]
                      : undefined
                  }
                />
              );
            })}
            {s.clash ? (
              <Cross
                x={spot.B.outer.x + v.pick(52, 40)}
                y={spot.B.outer.y - v.pick(26, 18)}
                r={v.pick(17, 12)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
