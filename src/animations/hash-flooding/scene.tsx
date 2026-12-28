"use client";

// 일부러 만든 충돌 (DSA-006). 보라가 지금 계산을 보이는 낱말, 빨강이 몰린 사슬, 파랑이 흩어진 키다.
import { Block, Pill, Say, ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { calcActors, shapeOf, tableActors, waitingActors } from "../hash-table-slots/hash-actors";
import { MANY, describe, hashOf, pileCost, scenarios, type FloodState } from "./frames";

function draw(s: FloodState, v: StageView, ko: boolean) {
  const shape = shapeOf(
    v,
    s.secret === null ? { links: 4, max: v.pick(92, 72) } : { links: 2, max: v.pick(116, 84) },
  );
  const piled = (slot: number) => s.table[slot].length > 2;
  const hash = s.key ? hashOf(s.key, s.secret) : 0;
  const x = v.pick(shape.calcX, v.cx);
  const started = s.table.some((c) => c.length > 0);
  return (
    <>
      {tableActors(v, s.table, shape, {
        size: v.pick(20, 13),
        tone: (e, slot) =>
          e.key === s.key && s.secret !== null ? "violet" : piled(slot) ? "danger" : "active",
        lift: (e) => e.key === s.key,
        number: (slot) => (piled(slot) ? "danger" : null),
        wire: (slot) => (piled(slot) ? "danger" : null),
      })}
      {s.key
        ? calcActors(v, ko, {
            key: s.key,
            hash,
            slots: s.table.length,
            step: 2,
            shape,
            sum:
              s.secret === null
                ? undefined
                : ko
                  ? `비밀 수 ${s.secret}, 해시 ${hash}`
                  : `secret ${s.secret}, hash ${hash}`,
          })
        : null}
      {started ? null : waitingActors(v, shape, s.waiting)}
      {s.secret !== null && !started ? (
        <Block
          key="secret"
          x={shape.x + v.pick(220, 170)}
          y={v.pick(v.cy, v.cy + 30)}
          w={v.pick(190, 150)}
          h={v.pick(84, 64)}
          size={v.pick(30, 22)}
          label={String(s.secret)}
          sub={ko ? "비밀 수" : "secret"}
          tone="teal"
          lift
        />
      ) : null}
      {s.many ? (
        <>
          <Say
            key="many-keys"
            x={x}
            y={v.pick(236, 26)}
            size={v.pick(20, 14)}
            text={
              ko
                ? `같은 해시 ${MANY.toLocaleString("en-US")}개`
                : `${MANY.toLocaleString("en-US")} equal hashes`
            }
          />
          <Pill
            key="many-cost"
            x={x}
            y={v.pick(284, 60)}
            size={v.pick(20, 14)}
            text={
              ko
                ? `견줌 ${pileCost(MANY).toLocaleString("en-US")}번`
                : `${pileCost(MANY).toLocaleString("en-US")} comparisons`
            }
            tone="danger"
          />
        </>
      ) : started && s.secret === null ? (
        <Pill
          key="compared"
          x={v.pick(shape.calcX, 300)}
          y={v.pick(388, 440)}
          size={v.pick(19, 13)}
          text={ko ? `견줌 ${s.compared}` : `${s.compared} compared`}
          tone={s.compared > 5 ? "danger" : "focus"}
        />
      ) : started && s.key === null ? (
        <Pill
          key="longest"
          x={x}
          y={v.pick(v.cy, 44)}
          size={v.pick(20, 14)}
          text={ko ? "가장 긴 사슬 2" : "longest chain 2"}
          tone="done"
        />
      ) : null}
    </>
  );
}

export function HashFloodingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "골라 보낸 키와 비밀 수" : "Chosen keys and a secret number"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
