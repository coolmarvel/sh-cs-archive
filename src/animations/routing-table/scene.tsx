"use client";

// 라우팅 표 따라가기 (NET-006): 표가 갈림길의 이정표다. 줄마다 나가는 길이 하나씩 이어져 있다.
// 넓은 쪽은 왼쪽에서 오른쪽으로, 좁은 쪽은 위에서 아래로 흐른다.
import {
  Block,
  Board,
  Device,
  ScenePlayer,
  Wire,
  type DeviceKind,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { TABLE, describe, scenarios, type Route } from "./frames";

const TONE: Record<Route["id"], Tone> = { lan: "teal", vpn: "violet", default: "active" };

export function RoutingTableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const none = ko ? "없음" : "none";
  const exits: Record<Route["id"], { kind: DeviceKind; name: string }> = {
    lan: { kind: "pc", name: ko ? "옆 PC" : "Next PC" },
    vpn: { kind: "server", name: ko ? "회사망" : "Company" },
    default: { kind: "router", name: ko ? "라우터 R" : "Router R" },
  };
  return (
    <ScenePlayer
      title={
        ko ? "라우팅 표: 목적지마다 나가는 길" : "The routing table: a way out for each destination"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const size = v.pick(21, 14.5);
        const board = { x: v.pick(398, 200), y: v.pick(270, 190), w: v.pick(420, 368) };
        // Board 가 줄을 놓는 자리와 같은 셈: 제목, 머리글, 줄 높이와 사이
        const step = size * 2.4;
        const bodyTop = size * (1.7 + 1.75);
        const total = bodyTop + 3 * size * 1.9 + 2 * size * 0.5;
        const rowY = (i: number) => board.y - total / 2 + bodyTop + size * 0.95 + i * step;
        const host = v.pick({ x: 98, y: 290 }, { x: 70, y: 58 });
        const exitAt = (i: number) =>
          v.pick({ x: 852, y: [112, 270, 420][i] }, { x: [76, 200, 324][i], y: 372 });
        const out = (i: number) =>
          v.pick({ x: 716, y: exitAt(i).y }, { x: [76, 200, 324][i], y: 302 });
        const wait = v.pick({ x: 116, y: 190 }, { x: 226, y: 58 });
        const hit = TABLE.findIndex((r) => r.id === s.row);
        const p = s.packet;
        const target = p?.at === "out" && hit >= 0 ? out(hit) : wait;
        const edge = { left: board.x - board.w / 2, right: board.x + board.w / 2 };
        const packetW = v.pick(156, 108);
        return (
          <>
            {v.narrow ? (
              <Wire
                key="in"
                from={{ x: host.x + 28, y: 58 }}
                bend={[{ x: 226, y: 58 }]}
                to={{ x: 226, y: board.y - total / 2 - 9 }}
                active={p?.at === "host"}
              />
            ) : (
              <Wire
                key="in"
                from={{ x: host.x + 44, y: host.y - 4 }}
                to={{ x: edge.left, y: host.y - 4 }}
                active={p?.at === "host"}
              />
            )}
            {TABLE.map((r, i) => {
              const to = exitAt(i);
              const on = (r.id === s.row && p?.at === "out") || s.all !== null;
              return v.narrow ? (
                <Wire
                  key={`out-${r.id}`}
                  from={{ x: to.x, y: board.y + total / 2 + 2 }}
                  to={{ x: to.x, y: to.y - 22 }}
                  tone={TONE[r.id]}
                  active={on}
                  dim={s.row !== null && r.id !== s.row}
                />
              ) : (
                <Wire
                  key={`out-${r.id}`}
                  from={{ x: edge.right + 6, y: rowY(i) }}
                  bend={[
                    { x: edge.right + 26, y: rowY(i) },
                    { x: edge.right + 52, y: to.y },
                  ]}
                  to={{ x: to.x - 40, y: to.y }}
                  tone={TONE[r.id]}
                  active={on}
                  dim={s.row !== null && r.id !== s.row}
                />
              );
            })}
            <Device
              key="a"
              kind="pc"
              x={host.x}
              y={host.y}
              size={v.pick(96, 60)}
              label="A"
              labelSize={v.pick(22, 15)}
              tone={p?.at === "host" ? "active" : "idle"}
            />
            <Board
              key="table"
              x={board.x}
              y={board.y}
              size={size}
              title={ko ? "A 의 라우팅 표" : "A's routing table"}
              cols={[
                { label: ko ? "목적지" : "Destination", w: v.pick(214, 166) },
                { label: ko ? "다음 홉" : "Next hop", w: v.pick(206, 202) },
              ]}
              rows={TABLE.map((r) => ({
                key: r.id,
                cells: [`${r.net}/${r.len}`, r.via ?? `${none} (${r.dev})`],
                tone: r.id === s.row || s.all ? TONE[r.id] : "dark",
                lift: r.id === s.row || s.all === "sum",
                dim: s.missed.includes(r.id) || (s.row !== null && r.id !== s.row),
              }))}
            />
            {TABLE.map((r, i) => (
              <Device
                key={`exit-${r.id}`}
                kind={exits[r.id].kind}
                x={exitAt(i).x}
                y={exitAt(i).y}
                size={v.pick(84, 54)}
                label={exits[r.id].name}
                labelSize={v.pick(20, 14)}
                tone={TONE[r.id]}
                lift={(r.id === s.row && p?.at === "out") || s.all === "sum"}
                dim={s.row !== null && r.id !== s.row}
              />
            ))}
            {p ? (
              <Block
                key={`packet-${p.dst}`}
                x={target.x}
                y={target.y}
                w={packetW}
                h={v.pick(54, 36)}
                tone="focus"
                label={p.dst}
                size={v.pick(20, 14)}
                lift
                from={host}
                via={
                  p.at === "out" && hit >= 0
                    ? v.narrow
                      ? [wait, { x: 200, y: rowY(hit) }, { x: target.x, y: 264 }, target]
                      : [
                          wait,
                          { x: edge.left, y: rowY(hit) },
                          { x: edge.right, y: rowY(hit) },
                          target,
                        ]
                    : undefined
                }
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
