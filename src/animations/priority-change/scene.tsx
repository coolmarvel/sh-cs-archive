"use client";

// 순위가 바뀌면 (DSA-004). 보라가 순위가 바뀐 것, 초록이 제자리를 찾은 것과 꺼낸 것, 빨강이 규칙을 어긴 둘이나 버린 것이다.
import { Block, Say, ScenePlayer, spread, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { heapActors, heapPlace } from "../heap-in-an-array/heap-actors";
import { parentOf } from "../heap-in-an-array/heap";
import { START, describe, nameOf, scenarios, type ChangeState } from "./frames";

function draw(s: ChangeState, v: StageView, ko: boolean) {
  // 셋째 시나리오만 여섯 칸이고, 꺼낸 것을 위에 늘어놓는다
  const twice = s.items.length + s.out.length > START.length;
  const slots = twice ? START.length + 1 : START.length;
  const extra = v.pick(84, 64);
  const look = {
    levels: 3,
    slots,
    above: twice ? extra : 0,
    below: s.places ? extra : 0,
  };
  const place = heapPlace(v, look);
  const outY = place.top - place.node.h / 2 - extra + v.pick(24, 18);
  const step = v.pick(82, 45);
  const outX = (i: number) => spread(v.cx + v.pick(56, 30), slots, step, i);
  const noteY = place.stripY + place.cellH / 2 + v.pick(34, 26) + extra - v.pick(28, 22);
  const noteStep = v.pick(110, 66);
  const names = START.map(nameOf);
  const bad = (i: number) => s.bad !== null && (i === s.bad || i === parentOf(s.bad));
  const tone = (i: number): Tone =>
    bad(i)
      ? "danger"
      : i === s.taking
        ? "focus"
        : nameOf(s.items[i]) === s.who
          ? s.done
            ? "done"
            : "violet"
          : "idle";
  return (
    <>
      {heapActors(v, s.items, {
        ...look,
        tone,
        lift: (i) => nameOf(s.items[i]) === s.who || i === s.taking,
        wire: (i) => (i === s.bad ? "danger" : null),
      })}
      {twice ? (
        <Say
          key="outName"
          x={outX(0) - step / 2 - v.pick(10, 5)}
          y={outY}
          size={v.pick(18, 12)}
          text={ko ? "꺼낸 것" : "taken out"}
          anchor="end"
          dim={s.out.length === 0}
        />
      ) : null}
      {s.out.map((o, i) => (
        <Block
          key={`n${o.item.id}`}
          x={outX(i)}
          y={outY}
          w={step - v.pick(10, 5)}
          h={v.pick(44, 32)}
          depth={v.pick(7, 4)}
          size={v.pick(21, 15)}
          label={o.item.label}
          tone={o.stale ? "danger" : "done"}
        />
      ))}
      {s.places
        ? names.map((name, i) => (
            <Block
              key={`note${name}`}
              x={spread(v.cx, names.length, noteStep, i)}
              y={noteY}
              w={noteStep - v.pick(10, 6)}
              h={v.pick(42, 32)}
              depth={0}
              size={v.pick(20, 14)}
              label={ko ? `${name} ${s.places?.[name]}번` : `${name} at ${s.places?.[name]}`}
              tone={s.noted.includes(name) ? "active" : "ghost"}
            />
          ))
        : null}
    </>
  );
}

export function PriorityChangeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "힙에 든 것의 순위 고치기" : "Changing a priority inside the heap"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
