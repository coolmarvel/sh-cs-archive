"use client";

// 스위치의 MAC 표 (NET-005): 네 모퉁이에 장비, 가운데 스위치와 그 표. 프레임 카드가 스위치에 와서 읽히고 나간다.
import { Board, Card, Cross, Device, Say, ScenePlayer, Wire, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { IDS, MAC, PORT, describe, scenarios, type HostId } from "./frames";

export function SwitchMacTableScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "스위치: 출발지로 배우고 목적지로 보낸다"
          : "A switch: learn by source, send by destination"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const host: Record<HostId, Point> = {
          a: v.pick({ x: 118, y: 122 }, { x: 46, y: 58 }),
          b: v.pick({ x: 842, y: 122 }, { x: 354, y: 58 }),
          c: v.pick({ x: 118, y: 392 }, { x: 46, y: 236 }),
          r: v.pick({ x: 842, y: 392 }, { x: 354, y: 236 }),
        };
        const hub = v.pick({ x: 480, y: 210 }, { x: 200, y: 160 });
        const desk = v.pick({ x: 480, y: 92 }, { x: 200, y: 64 });
        // 갈래 위에서 카드가 멈추는 자리
        const stop: Record<HostId, Point> = {
          a: v.pick({ x: 266, y: 152 }, { x: 132, y: 100 }),
          b: v.pick({ x: 694, y: 152 }, { x: 264, y: 100 }),
          c: v.pick({ x: 254, y: 328 }, { x: 128, y: 216 }),
          r: v.pick({ x: 704, y: 328 }, { x: 268, y: 216 }),
        };
        const portAt = (h: HostId): Point => ({
          x: hub.x + (h === "a" || h === "c" ? -1 : 1) * v.pick(94, 60),
          y: hub.y + (h === "a" || h === "b" ? v.pick(-46, -18) : v.pick(30, 5)),
        });
        // 가위표는 선 위에 얹는다
        const onWire = (h: HostId): Point => ({
          x: (host[h].x * 5 + hub.x * 4) / 9,
          y: (host[h].y * 5 + hub.y * 4) / 9,
        });
        const f = s.frame;
        const going = s.at === "switch" ? [] : s.at;
        const busy = (h: HostId) =>
          f !== null && (s.at === "switch" ? h === f.src && s.read === null : going.includes(h));
        const rows = (f2: NonNullable<typeof f>) => [
          {
            name: ko ? "출발지" : "From",
            value: MAC[f2.src],
            tone: s.read === "src" ? ("focus" as const) : undefined,
          },
          {
            name: ko ? "목적지" : "To",
            value: MAC[f2.dst],
            tone: s.read === "dst" ? ("focus" as const) : undefined,
          },
        ];
        return (
          <>
            {IDS.map((h) => (
              <Wire key={`w-${h}`} from={host[h]} to={hub} dim={s.dropped.includes(h)} />
            ))}
            {/* 빛은 프레임이 가는 쪽으로 흐른다: 들어올 때는 스위치로, 나갈 때는 장비로 */}
            {IDS.map((h) =>
              busy(h) ? (
                <Wire
                  key={`flow-${h}-${s.at === "switch" ? "in" : "out"}`}
                  from={s.at === "switch" ? host[h] : hub}
                  to={s.at === "switch" ? hub : host[h]}
                  tone={s.at === "switch" ? "active" : "done"}
                  active
                />
              ) : null,
            )}
            {/* 장비와 글자보다 먼저 그린다: 프레임이 스위치를 지날 때 이름과 번호를 덮지 않는다 */}
            {f && s.at === "switch" ? (
              <Card
                key={`frame-${s.no}`}
                x={desk.x}
                y={desk.y}
                w={v.pick(176, 108)}
                size={v.pick(21, 14)}
                depth={v.pick(11, 7)}
                tone="active"
                rows={rows(f)}
                from={host[f.src]}
                via={[host[f.src], hub, desk]}
              />
            ) : null}
            {f
              ? going.map((h) => (
                  <Card
                    key={`copy-${s.no}-${h}`}
                    x={stop[h].x}
                    y={stop[h].y}
                    w={v.pick(132, 80)}
                    size={v.pick(18, 12)}
                    depth={v.pick(10, 6)}
                    tone="active"
                    rows={rows(f)}
                    from={desk}
                    via={[desk, hub, stop[h]]}
                  />
                ))
              : null}
            {IDS.map((h) => (
              <Device
                key={h}
                kind={h === "r" ? "router" : "pc"}
                x={host[h].x}
                y={host[h].y}
                size={v.pick(94, 54)}
                label={h === "r" ? (ko ? "라우터" : "Router") : h.toUpperCase()}
                sub={MAC[h]}
                labelSize={v.pick(20, 14.5)}
                tone={
                  s.taken === h ? "done" : f?.src === h && s.at === "switch" ? "active" : "idle"
                }
                lift={s.taken === h}
                dim={s.dropped.includes(h)}
                after={s.taken === h ? 1 : 0}
              />
            ))}
            <Device
              key="switch"
              kind="switch"
              x={hub.x}
              y={hub.y}
              size={v.pick(140, 82)}
              tone={f ? "active" : "idle"}
              lift={s.read !== null}
            />
            {IDS.map((h) => (
              <Say
                key={`port-${h}`}
                x={portAt(h).x}
                y={portAt(h).y}
                text={String(PORT[h])}
                size={v.pick(20, 14)}
                mono
                dim={!busy(h)}
              />
            ))}
            <Board
              key="table"
              x={v.cx}
              y={v.pick(408, 376)}
              size={v.pick(21, 15)}
              slots={2}
              title={ko ? "스위치의 MAC 표" : "The switch's MAC table"}
              cols={[
                { label: "MAC", w: v.pick(130, 110) },
                { label: ko ? "포트" : "Port", w: v.pick(110, 100) },
              ]}
              rows={s.table.map((r) => ({
                key: r.mac,
                cells: [r.mac, String(r.port)],
                tone: s.row === r.mac ? ("focus" as const) : ("dark" as const),
                // 좁은 쪽은 머리글이 바로 위라, 들어 올리면 글자에 닿는다. 색만 바꾼다
                lift: !v.narrow && s.row === r.mac,
              }))}
            />
            {s.dropped.map((h) => (
              <Cross
                key={`cross-${h}`}
                x={onWire(h).x}
                y={onWire(h).y}
                r={v.pick(24, 15)}
                after={0}
              />
            ))}
          </>
        );
      }}
    </ScenePlayer>
  );
}
