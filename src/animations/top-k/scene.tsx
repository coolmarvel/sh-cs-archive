"use client";

// 가장 큰 k 개 (DSA-004). 위는 지나가는 값, 아래는 셋만 담는 힙이다. 보라가 힙의 맨 위(첫 시나리오에서는 문지기), 파랑이 이번에 온 값, 주황이 살펴보는 칸.
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { K, STREAM, describe, scenarios, type TopState } from "./frames";

function draw(s: TopState, v: StageView, ko: boolean) {
  const step = v.pick(82, 46);
  const rowY = v.pick(104, 82);
  const rowX = (i: number) => spread(v.cx, STREAM.length, step, i);
  const node = { w: v.pick(88, 62), h: v.pick(58, 44) };
  const spot = [
    { x: v.cx, y: v.pick(282, 226) },
    { x: v.cx - v.pick(120, 78), y: v.pick(388, 310) },
    { x: v.cx + v.pick(120, 78), y: v.pick(388, 310) },
  ];
  const fresh = s.now !== null && s.verdict === "in" ? `v${s.now}` : null;
  const heapTone = (i: number): Tone =>
    s.search.includes(i)
      ? "focus"
      : s.heap[i].id === fresh
        ? "active"
        : i === 0
          ? "violet"
          : "idle";
  return (
    <>
      <Say
        key="rowName"
        x={v.cx}
        y={rowY - v.pick(58, 44)}
        size={v.pick(18, 13)}
        text={ko ? "하나씩 지나가는 값" : "values passing by"}
        dim
      />
      {STREAM.map((value, i) => (
        <Block
          key={`row${i}`}
          x={rowX(i)}
          y={rowY}
          w={step - v.pick(10, 5)}
          h={v.pick(54, 40)}
          depth={v.pick(7, 4)}
          size={v.pick(24, 17)}
          label={String(value)}
          tone={i === s.now ? (s.verdict === "away" ? "danger" : "active") : "idle"}
          dim={i < s.seen && i !== s.now}
          lift={i === s.now}
        />
      ))}
      {s.heap.slice(1).map((_, k) => (
        <Wire
          key={`w${k + 1}`}
          from={{ x: spot[0].x, y: spot[0].y + node.h / 2 }}
          to={{ x: spot[k + 1].x, y: spot[k + 1].y - node.h / 2 }}
          arrow={false}
        />
      ))}
      {Array.from({ length: K - s.heap.length }, (_, k) => {
        const p = spot[s.heap.length + k];
        return (
          <Block
            key={`free${s.heap.length + k}`}
            x={p.x}
            y={p.y}
            {...node}
            depth={0}
            tone="ghost"
          />
        );
      })}
      {s.heap.map((item, i) => (
        <Block
          key={`n${item.id}`}
          x={spot[i].x}
          y={spot[i].y}
          {...node}
          from={{ x: rowX(Number(item.id.slice(1))), y: rowY }}
          depth={v.pick(8, 5)}
          size={v.pick(26, 18)}
          label={String(item.key)}
          tone={heapTone(i)}
          lift={s.search.includes(i) || item.id === fresh}
        />
      ))}
      {s.heap.length ? (
        <Pointer
          key="gate"
          x={spot[0].x}
          y={spot[0].y - node.h / 2 - v.pick(22, 15)}
          side="above"
          label={s.heap[0].key === 9 ? (ko ? "맨 위" : "top") : ko ? "문지기" : "gatekeeper"}
          size={v.pick(18, 13)}
          mono={false}
          tone="violet"
        />
      ) : null}
      <Pill
        key="count"
        x={v.cx}
        y={v.pick(476, 382)}
        text={
          ko
            ? `남긴 것 ${s.heap.length}, 버린 것 ${s.away}`
            : `${s.heap.length} kept, ${s.away} thrown away`
        }
        size={v.pick(20, 14)}
        tone={s.seen === STREAM.length ? "done" : "idle"}
      />
    </>
  );
}

export function TopKScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가장 큰 셋만 남기는 문지기" : "A gatekeeper for the largest three"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
