"use client";

// 같은 문제를 몇 번이나 푸나 (DSA-008). 주황이 지금 나누거나 적은 것, 파랑이 그 답을 얻으려고 보는 것, 초록이 처음 묻는 것, 빨강이 되물은 것이다.
import { Block, Board, Device, Pill, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, isFirst, timesAsked, type SplitState } from "./frames";
import { TOP, ways } from "./stairs";
import { LEVELS, treeActors } from "./tree-actors";

type Of<V extends SplitState["view"]> = Extract<SplitState, { view: V }>;

function stairs(s: Of<"stairs">, v: StageView, ko: boolean) {
  const w = v.pick(96, 46);
  const step = v.pick(37, 32);
  const low = v.pick(56, 52);
  const person = v.pick(76, 50);
  const high = low + (TOP - 1) * step;
  const pillGap = v.pick(48, 40);
  const floor = v.cy + (high + person * 0.96 - pillGap) / 2;
  // 땅에 선 사람이 상자보다 좁아서 그 차이의 반만큼 왼쪽으로 옮겨야 그림이 가운데에 온다
  const x = (n: number) => spread(v.cx - v.pick(15, 6), TOP + 1, w, n);
  const height = (n: number) => low + (n - 1) * step;
  const top = (n: number) => (n ? floor - height(n) : floor);
  const from = s.split ? [s.split - 1, s.split - 2] : [];
  const tone = (n: number): Tone =>
    s.split === n || s.fresh.includes(n)
      ? "focus"
      : from.includes(n)
        ? "active"
        : s.known.includes(n)
          ? "done"
          : "idle";
  const said = s.split
    ? ko
      ? `${s.split}칸의 답 = ${s.split - 1}칸의 답 + ${s.split - 2}칸의 답`
      : `answer for ${s.split} = answer for ${s.split - 1} + answer for ${s.split - 2}`
    : s.known.length === TOP
      ? ko
        ? `${TOP}칸을 오르는 방법 ${ways(TOP)}가지`
        : `${ways(TOP)} ways to climb ${TOP} stairs`
      : s.known.length
        ? ko
          ? "작은 글자는 그 칸까지 오르는 방법의 수"
          : "small text: ways to get to that stair"
        : ko
          ? "상자의 숫자는 몇째 칸인지"
          : "the number in a box: which stair";
  const stand = s.split || (s.known.length === TOP ? TOP : 0);
  return (
    <>
      {Array.from({ length: TOP }, (_, i) => i + 1).map((n) => (
        <Block
          key={`s${n}`}
          x={x(n)}
          y={floor - height(n) / 2}
          w={w}
          h={height(n)}
          depth={v.pick(12, 7)}
          size={v.pick(27, 18)}
          label={String(n)}
          sub={
            s.known.includes(n)
              ? ko
                ? `${ways(n)}가지`
                : `${ways(n)} way${ways(n) > 1 ? "s" : ""}`
              : undefined
          }
          mono={false}
          labelAt="center"
          tone={tone(n)}
        />
      ))}
      {from.map((n) => (
        <Wire
          key={`j${s.split}-${n}`}
          from={{ x: x(n), y: top(n) - 4 }}
          to={{ x: x(s.split) - v.pick(30, 15), y: top(s.split) - v.pick(20, 12) }}
          bend={[
            {
              x: x(n),
              y: top(s.split) - v.pick(n === s.split - 1 ? 20 : 46, n === s.split - 1 ? 12 : 30),
            },
            ...(n === s.split - 1
              ? []
              : [{ x: x(s.split) - v.pick(30, 15), y: top(s.split) - v.pick(46, 30) }]),
          ]}
          tone="active"
          active
          arrow
        />
      ))}
      <Device
        key="me"
        kind="person"
        x={x(stand)}
        y={top(stand) - person * 0.48}
        size={person}
        tone="focus"
      />
      <Pill
        key="say"
        x={v.cx}
        y={floor + pillGap}
        size={v.pick(20, 13)}
        text={said}
        tone={s.split ? "active" : s.known.length === TOP ? "done" : "idle"}
      />
    </>
  );
}

function tree(s: Of<"tree">, v: StageView, ko: boolean) {
  const h = v.pick(52, 42);
  const dy = v.pick(80, 68);
  const pillGap = v.pick(52, 42);
  const total = (LEVELS - 1) * dy + h + pillGap;
  const top = (v.h - total) / 2 + h / 2;
  const times = [4, 3].map(timesAsked);
  return (
    <>
      {treeActors(v, {
        cx: v.cx,
        top,
        dx: v.pick(98, 48),
        dy,
        w: v.pick(66, 38),
        h,
        size: v.pick(25, 18),
        show: (a) => a.path.length <= s.depth,
        tone: (a) =>
          s.mark === "first"
            ? isFirst(a.path)
              ? "done"
              : "danger"
            : s.mark === "same"
              ? a.n === 4
                ? "focus"
                : a.n === 3
                  ? "violet"
                  : "idle"
              : a.path.length >= s.fresh
                ? "active"
                : "idle",
      })}
      <Pill
        key="say"
        x={v.cx}
        y={top + (LEVELS - 1) * dy + h / 2 + pillGap}
        size={v.pick(20, 13)}
        text={
          s.mark === "same"
            ? ko
              ? `4칸 ${times[0]}번, 3칸 ${times[1]}번`
              : `4 asked ${times[0]} times, 3 asked ${times[1]} times`
            : s.mark === "first"
              ? ko
                ? "처음 6번, 되물은 것 9번"
                : "6 new, 9 asked again"
              : ko
                ? `지금까지 ${s.asked}번 물음`
                : `${s.asked} asked so far`
        }
        tone={s.mark === "first" ? "danger" : s.mark === "same" ? "violet" : "active"}
      />
    </>
  );
}

function grow(s: Of<"grow">, v: StageView, ko: boolean) {
  const n = (x: number) => x.toLocaleString("en-US");
  return (
    <Board
      key="grow"
      x={v.cx}
      y={v.cy}
      size={v.pick(26, 18)}
      slots={4}
      cols={[
        { label: ko ? "칸 수" : "stairs", w: v.pick(150, 74) },
        { label: ko ? "서로 다른 물음" : "different", w: v.pick(220, 120) },
        { label: ko ? "물은 수" : "asked", w: v.pick(270, 150) },
      ]}
      rows={s.rows.map((r, i) => ({
        key: `r${r.n}`,
        cells: [n(r.n), n(r.n), n(r.asked)],
        tone: i === s.rows.length - 1 ? "focus" : "dark",
        lift: i === s.rows.length - 1,
      }))}
    />
  );
}

export function RepeatedSubproblemsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 물음이 되풀이된다" : "The same questions again and again"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "stairs" ? stairs(s, v, ko) : s.view === "tree" ? tree(s, v, ko) : grow(s, v, ko)
      }
    </ScenePlayer>
  );
}
