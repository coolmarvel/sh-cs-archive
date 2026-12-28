"use client";

// 힙 정렬 (DSA-004). 초록이 정렬이 끝난 칸, 주황이 힙의 맨 위에 있는 가장 큰 값, 회색이 힙의 나머지다.
import { Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { firstBroken, keysOf, larger } from "../heap-in-an-array/heap";
import { heapActors, heapPlace } from "../heap-in-an-array/heap-actors";
import { START, describe, scenarios, type SortState } from "./frames";

function draw(s: SortState, v: StageView, ko: boolean) {
  const few = s.items.length < START.length;
  const look = { levels: few ? 2 : 3, below: v.pick(34, 26), slots: s.items.length };
  const place = heapPlace(v, look);
  const tone = (i: number): Tone =>
    i >= s.size ? "done" : s.items[i].id === s.raised ? "focus" : "idle";
  const nameY = place.stripY + place.cellH / 2 + v.pick(56, 42);
  const broken = firstBroken(keysOf(s.items.slice(0, s.size)), larger) >= 0;
  const heapName = !broken
    ? ko
      ? "힙"
      : "heap"
    : s.sent
      ? ko
        ? "고쳐야 하는 힙"
        : "heap to repair"
      : ko
        ? "아직 힙이 아니다"
        : "not a heap yet";
  const middle = (from: number, to: number) =>
    (place.cell(from, s.items.length).x + place.cell(to, s.items.length).x) / 2;
  return (
    <>
      {heapActors(v, s.items, {
        ...look,
        size: s.size,
        tone,
        lift: (i) => s.items[i].id === s.sent || (i < s.size && s.items[i].id === s.raised),
      })}
      {s.size > 0 ? (
        <Say
          key="heapName"
          x={middle(0, s.size - 1)}
          y={nameY}
          size={v.pick(18, 13)}
          text={heapName}
          dim
        />
      ) : null}
      {s.size < s.items.length ? (
        <Say
          key="sortedName"
          x={middle(s.size, s.items.length - 1)}
          y={nameY}
          size={v.pick(18, 13)}
          text={ko ? "정렬됨" : "sorted"}
          tone="done"
        />
      ) : null}
    </>
  );
}

export function HeapSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "맨 위를 맨 뒤로 보내며 정렬하기" : "Sorting by sending the top to the back"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
