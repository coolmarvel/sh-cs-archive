"use client";

// 꺼내기 (DSA-004). 보라가 내려가는 값, 주황이 고른 자식, 파랑이 함께 견준 자식, 초록이 꺼낸 값이다. 규칙을 어기면 빨강.
import { Block, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { heapActors, heapPlace } from "../heap-in-an-array/heap-actors";
import { START, describe, scenarios, type PopState } from "./frames";

function draw(s: PopState, v: StageView, ko: boolean) {
  const head = v.pick(72, 54);
  const look = { levels: 3, above: head, slots: START.length };
  const place = heapPlace(v, look);
  const rowY = place.top - place.node.h / 2 - head + v.pick(20, 16);
  const step = v.pick(62, 40);
  const left = v.pick(v.cx - 2 * step, v.cx - 2.3 * step);
  const bad = (i: number) => s.bad !== null && (i === s.bad || i === 0);
  const tone = (i: number): Tone =>
    bad(i)
      ? "danger"
      : i === s.at
        ? s.done
          ? "done"
          : "violet"
        : i === s.chosen
          ? "focus"
          : s.kids.includes(i)
            ? "active"
            : i === 0 && s.good.length
              ? "done"
              : "idle";
  return (
    <>
      <Say
        key="outName"
        x={left - step * v.pick(0.75, 0.7)}
        y={rowY}
        size={v.pick(19, 13)}
        text={ko ? "꺼낸 값" : "taken out"}
        anchor="end"
        dim={s.out.length === 0}
      />
      {heapActors(v, s.items, {
        ...look,
        tone,
        lift: (i) => i === s.at || i === s.chosen,
        wire: (i) =>
          i === s.bad
            ? "danger"
            : i === s.chosen
              ? "focus"
              : s.good.includes(i)
                ? "done"
                : s.kids.includes(i)
                  ? "active"
                  : null,
      })}
      {s.out.map((item, i) => (
        <Block
          key={`n${item.id}`}
          x={left + i * step}
          y={rowY}
          w={step - v.pick(8, 5)}
          h={v.pick(42, 32)}
          depth={v.pick(7, 4)}
          size={v.pick(22, 16)}
          label={String(item.key)}
          tone="done"
        />
      ))}
    </>
  );
}

export function HeapPopScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "맨 위를 꺼내고 빈자리를 메우기" : "Taking the top and filling the gap"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
