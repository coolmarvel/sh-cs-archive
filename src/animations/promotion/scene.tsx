"use client";

// 왼쪽이 앱, 오른쪽 위아래가 두 서버다. 상자 하나가 확정한 주문 하나다. 승격하면 서버 칸의 이름이 바뀐다 (DB-008).
import {
  Block,
  Cross,
  Device,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { SERVER_NAMES, describe, scenarios, type OrderLook, type PromotionState } from "./frames";

const LOOK_TONE: Record<OrderLook, Tone> = { both: "done", one: "focus", lost: "danger" };
const SLOTS = 4;

function layout(v: StageView, apps: number) {
  const y = [v.pick(140, 112), v.pick(400, 348)] as const;
  const zone = { x: v.pick(612, 247), w: v.pick(616, 282), h: v.pick(200, 196) };
  /** 선반은 오른쪽으로 두께만큼 더 나오므로, 좁은 화면에서는 왼쪽에 붙인다 */
  const shelf = { x: v.pick(612, 241), w: v.pick(576, 262) };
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
    line: (k: number, to: number) => {
      const end = { x: v.pick(294, 103), y: y[to] + v.pick([10, -10], [34, -34])[to] };
      if (!two)
        return {
          from: { x: v.pick([194, 178], [72, 70])[to], y: v.pick([226, 302], [196, 256])[to] },
          to: end,
        };
      return k === to
        ? { from: { x: v.pick(190, 63), y: y[k] }, to: { ...end, y: y[k] } }
        : { from: { x: v.pick(176, 50), y: y[k] + v.pick(86, 54) }, to: end };
    },
  };
}

export function PromotionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "대기 서버를 주 서버로" : "A standby becomes the primary"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: PromotionState, v) => {
        const L = layout(v, s.apps.length);
        return [
          ...s.servers.map((server, i) => {
            const name = SERVER_NAMES[locale][server.name];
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
            <Shelf key={`shelf-${i}`} {...L.shelf} y={L.tape(i) + L.record.h / 2 + 5} />
          )),
          ...s.servers.flatMap((server, i) =>
            server.orders.map((o, slot) => (
              <Block
                key={`order-${i}-${o.id}`}
                x={L.at(slot)}
                y={L.tape(i)}
                {...L.record}
                depth={v.pick(10, 6)}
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
      }}
    </ScenePlayer>
  );
}
