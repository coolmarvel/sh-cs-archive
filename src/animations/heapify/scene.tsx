"use client";

// 한꺼번에 만들기 (DSA-004). 초록이 이미 힙인 칸, 보라가 이번에 움직인 값, 파랑이 그 값이 지나온 칸이다.
import { Pill, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { heapActors, heapPlace } from "../heap-in-an-array/heap-actors";
import { describe, scenarios, type HeapifyState } from "./frames";

function draw(s: HeapifyState, v: StageView, ko: boolean) {
  const head = v.pick(60, 50);
  const look = { levels: 3, above: head, numbers: true };
  const place = heapPlace(v, look);
  const tone = (i: number): Tone => {
    if (s.moving !== null && s.items[i].id === s.moving) return "violet";
    if (s.path.includes(i)) return "active";
    if (s.ready.includes(i)) return "done";
    return "idle";
  };
  const steps = s.steps;
  const items = steps ? steps.map((n, i) => ({ id: `s${i}`, key: n, label: String(n) })) : s.items;
  return (
    <>
      {heapActors(v, items, {
        ...look,
        size: s.size,
        tone: (i) => (steps ? (s.path.includes(i) ? "focus" : tone(i)) : tone(i)),
        dim: (i) => i >= s.size,
        lift: (i) => s.moving !== null && s.items[i].id === s.moving,
        wire: (i) => (s.lines.includes(i) ? "active" : null),
      })}
      <Pill
        key="count"
        x={v.cx}
        y={place.top - place.node.h / 2 - head + v.pick(18, 14)}
        text={
          steps
            ? s.moved
              ? ko
                ? `더하면 ${s.moved}`
                : `sum ${s.moved}`
              : ko
                ? "많아야 몇 층"
                : "levels at most"
            : ko
              ? `옮긴 횟수 ${s.moved}`
              : `${s.moved} moves`
        }
        size={v.pick(20, 14)}
        tone={s.moved ? "focus" : "idle"}
      />
    </>
  );
}

export function HeapifyScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "일곱 값을 힙으로 만드는 두 길" : "Two ways to turn seven values into a heap"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
