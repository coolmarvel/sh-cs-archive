"use client";

// 이진 탐색: 반씩 버리기 (DSA-007). 파랑 띠가 남은 후보, 주황은 지금 보는 칸, 흐린 칸은 버린 칸이다.
// 빨강은 뒤섞인 배열에서 버린 쪽에 있던 찾는 값이다.
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, left, scenarios, type HalvingState } from "./frames";

function draw(s: HalvingState, v: StageView, ko: boolean) {
  const n = s.values.length;
  const many = n > 10;
  const gap = many ? v.pick(57, 25) : v.pick(104, 50);
  const cell = { w: gap - v.pick(6, 2), h: v.pick(many ? 76 : 92, many ? 46 : 56) };
  const y = v.pick(286, 246);
  const x = (i: number) => spread(v.cx, n, gap, i);
  const now = s.looked.at(-1);
  const count = left(s);
  const inside = (i: number) => i >= s.lo && i <= s.hi;
  const tone = (i: number): Tone => {
    if (s.answer === i) return "done";
    if (s.lost === i) return "danger";
    if (i === now) return "focus";
    return inside(i) ? "active" : "idle";
  };
  const sign = s.sign === "small" ? "<" : s.sign === "large" ? ">" : "=";
  return (
    <>
      <Say
        key="want"
        x={v.cx - v.pick(56, 40)}
        y={v.pick(92, 78)}
        size={v.pick(22, 15)}
        anchor="end"
        text={ko ? "찾는 값" : "looking for"}
      />
      <Block
        key="key"
        x={v.cx}
        y={v.pick(92, 78)}
        w={v.pick(88, 58)}
        h={v.pick(62, 42)}
        depth={v.pick(8, 5)}
        size={v.pick(28, 19)}
        label={String(s.key)}
        tone="violet"
      />
      {now !== undefined ? (
        <Say
          key="compare"
          x={v.cx + v.pick(66, 42)}
          y={v.pick(92, 78)}
          size={v.pick(22, 15)}
          anchor="start"
          mono
          text={`${s.values[now]} ${sign} ${s.key}`}
          tone="focus"
        />
      ) : null}
      {count > 0 ? (
        <Zone
          key="left"
          x={(x(s.lo) + x(s.hi)) / 2}
          y={y}
          w={gap * count + v.pick(8, 4)}
          h={cell.h + v.pick(30, 20)}
          tone={s.answer === null ? "active" : "done"}
          on
        />
      ) : null}
      {s.values.map((value, i) => (
        <Block
          key={`cell${i}`}
          x={x(i)}
          y={y}
          {...cell}
          depth={many ? v.pick(7, 3) : v.pick(10, 6)}
          size={many ? v.pick(22, 13) : v.pick(28, 19)}
          label={String(value)}
          tone={tone(i)}
          dim={!inside(i) && i !== now && s.lost !== i}
          lift={i === now || s.answer === i}
        />
      ))}
      {s.values.map((_, i) => (
        <Say
          key={`no${i}`}
          x={x(i)}
          y={y + cell.h / 2 + v.pick(36, 25)}
          size={v.pick(16, 12)}
          mono
          text={String(i)}
          dim
        />
      ))}
      {now !== undefined ? (
        <Pointer
          key="now"
          x={x(now)}
          y={y - cell.h / 2 - v.pick(24, 17)}
          side="above"
          label={ko ? `${now}번` : String(now)}
          mono={false}
          size={v.pick(20, 14)}
          tone="focus"
        />
      ) : null}
      <Pill
        key="left-count"
        x={v.cx}
        y={v.pick(456, 392)}
        text={
          s.answer !== null && s.answer >= 0
            ? ko
              ? `찾음, 본 칸 ${s.looked.length}개`
              : `found, ${s.looked.length} cells looked at`
            : count === 0
              ? ko
                ? `없음, 본 칸 ${s.looked.length}개`
                : `not found, ${s.looked.length} cells looked at`
              : ko
                ? `남은 칸 ${count}개`
                : `${count} ${count === 1 ? "cell" : "cells"} left`
        }
        size={v.pick(22, 15)}
        tone={
          s.answer === null
            ? "active"
            : s.answer >= 0
              ? "done"
              : s.lost !== null
                ? "danger"
                : "focus"
        }
      />
    </>
  );
}

export function BinarySearchHalvingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가운데를 보고 반을 버리기" : "Look at the middle, throw away half"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
