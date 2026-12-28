"use client";

// 배열 하나에 담은 나무 (DSA-004). 주황이 지금 보는 칸, 파랑이 거기서 찾은 칸이다. 초록 선은 규칙을 지킨 곳, 빨간 선은 어긴 곳.
import { Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { heapActors, heapPlace } from "./heap-actors";
import { describe, scenarios, type HeapState } from "./frames";

function draw(s: HeapState, v: StageView) {
  const sums = v.pick(44, 42);
  const look = { levels: 3, above: sums, numbers: true };
  const place = heapPlace(v, look);
  const tone = (i: number): Tone => {
    if (s.bad !== null && (i === s.bad || i === s.at)) return "danger";
    if (i === s.at) return "focus";
    return s.found.includes(i) ? "active" : "idle";
  };
  const items = s.keys.map((key) => ({ id: `k${key}`, key }));
  return (
    <>
      {s.sum.map((text, i) => (
        <Say
          key={`sum${i}`}
          x={v.cx + (i - (s.sum.length - 1) / 2) * v.pick(220, 146)}
          y={place.top - place.node.h / 2 - sums + v.pick(8, 6)}
          size={v.pick(22, 14)}
          mono
          text={text}
          tone="active"
        />
      ))}
      {heapActors(v, items, {
        ...look,
        tone,
        lift: (i) => i === s.at,
        wire: (i) => (i === s.bad ? "danger" : s.good.includes(i) ? "done" : null),
      })}
    </>
  );
}

export function HeapInAnArrayScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "나무이면서 배열인 힙" : "A heap is a tree and an array"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v)}
    </ScenePlayer>
  );
}
