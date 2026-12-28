"use client";

// SERIALIZABLE (DB-004). 뒤의 두 시나리오는 write-skew/oncall-scene.tsx 의 당직표 그림을 함께 쓴다.
// 첫 시나리오는 위부터 T1 다음 T2, T2 다음 T1, 겹쳐서 돌린 줄이다. 파란 구역이 이번에 움직인 줄, 주황이 방금 끝난 트랜잭션,
// 회색이 앞서 끝난 트랜잭션, 초록이 하나씩 돌린 끝, 빨강이 겹쳐서 나온 끝, 점선이 아직 돌리지 않은 자리다.
import { Block, ScenePlayer, Zone, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { WANTS } from "../write-skew/oncall";
import { drawCall } from "../write-skew/oncall-scene";
import { describe, scenarios, type LaneId, type OrdersState } from "./frames";

function drawOrders(s: OrdersState, v: StageView, ko: boolean) {
  const zone = { w: v.pick(850, 376), h: v.pick(142, 134) };
  const box = { w: v.pick(232, 100), h: v.pick(74, 60) };
  const gap = box.w + v.pick(42, 19);
  // 상자의 옆면까지 셈해 가운데에 놓는다
  const mid = v.cx - 5;
  const names: Record<LaneId, string> = ko
    ? { T1T2: "T1 다음 T2", T2T1: "T2 다음 T1", overlap: "둘을 겹쳐서" }
    : { T1T2: "T1, then T2", T2T1: "T2, then T1", overlap: "Both overlapping" };
  return s.lanes.map((lane, i) => {
    const y = v.cy + (i - 1) * (zone.h + v.pick(14, 11));
    const at = y + v.pick(12, 10);
    const now = s.lane === lane.id;
    const bad = lane.left !== null && lane.left.length === 0;
    return [
      <Zone
        key={`lane-${lane.id}`}
        x={v.cx}
        y={y}
        w={zone.w}
        h={zone.h}
        label={names[lane.id]}
        on={now}
        tone="active"
        size={v.pick(17, 12.5)}
      />,
      ...[0, 1].map((k) => {
        const turn = lane.turns[k];
        const fresh = now && (lane.id === "overlap" || k === lane.turns.length - 1);
        return (
          <Block
            key={`${lane.id}-${k}`}
            x={spread(mid, 3, gap, k)}
            y={at}
            w={box.w}
            h={box.h}
            size={v.pick(20, 14)}
            mono={false}
            tone={!turn ? "ghost" : fresh ? "focus" : "idle"}
            lift={Boolean(turn) && fresh}
            dim={s.compare}
            label={
              turn
                ? ko
                  ? `${turn.who}: ${turn.count}명`
                  : `${turn.who}: ${turn.count}`
                : `${k + 1}`
            }
            sub={
              turn
                ? ko
                  ? `${WANTS[turn.who]} ${turn.leaves ? "빠짐" : "남음"}`
                  : `${WANTS[turn.who]} ${turn.leaves ? "leaves" : "stays"}`
                : undefined
            }
          />
        );
      }),
      <Block
        key={`${lane.id}-end`}
        x={spread(mid, 3, gap, 2)}
        y={at}
        w={box.w}
        h={box.h}
        size={v.pick(20, 14)}
        mono={false}
        tone={lane.left === null ? "ghost" : bad ? "danger" : "done"}
        lift={s.compare}
        label={
          lane.left === null
            ? ko
              ? "끝"
              : "end"
            : ko
              ? `당직 ${lane.left.length}명`
              : `${lane.left.length} on call`
        }
        sub={
          lane.left === null ? undefined : lane.left.join(", ") || (ko ? "아무도 없음" : "nobody")
        }
      />,
    ];
  });
}

export function SerializableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "하나씩 돌린 것과 같은 결과만 남긴다"
          : "Only results that one-at-a-time runs could give"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "call" ? drawCall(s.call, v, ko) : drawOrders(s.orders, v, ko))}
    </ScenePlayer>
  );
}
