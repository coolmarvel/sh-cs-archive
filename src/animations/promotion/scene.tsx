"use client";

// 왼쪽이 앱, 오른쪽 위아래가 두 서버다. 상자 하나가 확정한 주문 하나다. 승격하면 서버 칸의 이름이 바뀐다 (DB-008).
import {
  Block,
  Cross,
  Device,
  SEAT,
  Shelf,
  Wire,
  Zone,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import { SERVER_NAMES, describe, scenarios, type OrderLook, type PromotionState } from "./frames";

const LOOK_TONE: Record<OrderLook, Tone> = { both: "done", one: "focus", lost: "danger" };
const SLOTS = 4;

function layout(v: StageView, apps: number) {
  const y = [v.pick(140, 112), v.pick(400, 348)] as const;
  const zone = { x: v.pick(612, 247), w: v.pick(616, 282), h: v.pick(200, 196) };
  const shelf = { x: zone.x, w: v.pick(576, 262) };
  const left = shelf.x - shelf.w / 2;
  const step = shelf.w / SLOTS;
  const two = apps > 1;
  return {
    y,
    zone,
    gap: { top: y[0] + zone.h / 2, bottom: y[1] - zone.h / 2 },
    at: (slot: number) => left + step * (slot + 0.5),
    tape: (i: number) => y[i] + v.pick(16, 12),
    record: { w: step - v.pick(18, 8), h: v.pick(78, 56) },
    shelf,
    app: (k: number) => ({
      x: v.pick(116, two ? 34 : 42),
      y: two ? y[k] : v.pick(270, 230),
      size: two ? v.pick(112, 48) : v.pick(130, 60),
    }),
    /** 앱의 옆에서 구역의 왼쪽 벽까지. 다른 줄의 구역으로 갈 때는 그 구역의 가까운 쪽으로 들어간다 */
    line: (k: number, to: number) => {
      const wall = zone.x - zone.w / 2;
      const app = two
        ? { x: v.pick(116, 34), y: y[k] }
        : { x: v.pick(116, 42), y: v.pick(270, 230) };
      const near = two && k === to ? 0 : v.pick(52, 66) * (to ? -1 : 1);
      return {
        from: { x: app.x + v.pick(two ? 52 : 60, two ? 22 : 28), y: app.y },
        to: { x: wall, y: y[to] + near },
      };
    },
  };
}

export default scene(
  { ko: "대기 서버를 주 서버로", en: "A standby becomes the primary" },
  { scenarios, describe },
  (s: PromotionState, v, ko) => {
    const L = layout(v, s.apps.length);
    return [
      ...s.servers.map((server, i) => {
        const name = SERVER_NAMES[ko ? "ko" : "en"][server.name];
        const fresh = server.name === "newPrimary";
        const power = server.closing
          ? ko
            ? ": 끄는 중"
            : ": shutting down"
          : server.on
            ? ""
            : ko
              ? ": 꺼짐"
              : ": off";
        return (
          <Zone
            key={`zone-${i}`}
            {...L.zone}
            y={L.y[i]}
            size={v.pick(18, 13)}
            on={!server.on || fresh}
            tone={server.on ? (fresh ? "active" : undefined) : "danger"}
            label={`${name}${power}`}
          />
        );
      }),
      ...s.servers.map((_, i) => (
        <Shelf key={`shelf-${i}`} {...L.shelf} y={L.tape(i) + L.record.h / 2 + SEAT} />
      )),
      ...s.servers.flatMap((server, i) =>
        server.orders.map((o, slot) => (
          <Block
            key={`order-${i}-${o.id}`}
            x={L.at(slot)}
            y={L.tape(i)}
            {...L.record}
            size={v.pick(22, 14)}
            mono={false}
            from={
              s.crossing?.order === o.id && s.crossing.from !== i
                ? { x: L.at(slot), y: L.tape(s.crossing.from) }
                : undefined
            }
            dim={!server.on}
            tone={LOOK_TONE[o.look]}
            label={ko ? `주문 ${o.id}` : `order ${o.id}`}
          />
        )),
      ),
      s.crossing ? (
        <Wire
          key={`cross-${s.crossing.order}`}
          from={
            s.crossing.from === 0
              ? { x: L.at(s.crossing.order - 1), y: L.gap.top - 20 }
              : { x: L.at(s.crossing.order - 1), y: L.gap.bottom - 2 }
          }
          to={
            s.crossing.from === 0
              ? { x: L.at(s.crossing.order - 1), y: L.gap.bottom + v.pick(8, 6) }
              : { x: L.at(s.crossing.order - 1), y: L.gap.top - 20 }
          }
          tone="active"
          active
          arrow
        />
      ) : null,
      ...s.apps.flatMap((app, k) => {
        const { from, to } = L.line(k, app.to);
        return [
          <Wire
            key={`line-${k}`}
            from={from}
            to={to}
            tone={app.ok ? "active" : "danger"}
            active
            arrow={app.ok || !v.narrow}
            broken={!app.ok}
          />,
          app.ok ? null : (
            <Cross
              key={`cross-${k}`}
              x={(from.x + to.x) / 2}
              y={(from.y + to.y) / 2}
              r={v.pick(15, 9)}
            />
          ),
        ];
      }),
      ...s.apps.map((_, k) => (
        <Device
          key={`app-${k}`}
          kind="pc"
          {...L.app(k)}
          labelSize={v.pick(20, 14)}
          label={`${ko ? "앱" : "app"}${s.apps.length > 1 ? ` ${k + 1}` : ""}`}
          tone="active"
        />
      )),
    ];
  },
);
