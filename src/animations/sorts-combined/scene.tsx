"use client";

// 섞어 쓰는 정렬 (DSA-005). 청록, 보라, 파랑이 찾은 줄, 주황이 거꾸로 내려가는 줄이다. 갈아타기에서는 파랑이 지금 무리를 맡은 정렬이다.
import { Block, Pill, Say, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rowActors, slotX, type RowLook } from "../insertion-sort/card-actors";
import { cardsOf } from "../insertion-sort/cards";
import {
  NINE,
  WHOLE,
  describe,
  findRuns,
  scenarios,
  sorterFor,
  type CombinedState,
  type Sorter,
} from "./frames";

type Runs = Extract<CombinedState, { view: "runs" }>;
type Choice = Extract<CombinedState, { view: "choice" }>;

const RUN_TONES: readonly Tone[] = ["teal", "violet", "active"];
/** 처음 찾은 줄이 끝나는 칸. 앞의 둘을 합친 뒤에도 남은 줄은 제 색을 지킨다 */
const ENDS = findRuns(cardsOf(NINE)).map((r) => r.to);
const toneOf = (end: number) => RUN_TONES[ENDS.indexOf(end)];

function drawRuns(s: Runs, v: StageView, ko: boolean) {
  const n = s.line.length;
  const look: RowLook = {
    x: v.cx,
    y: v.cy + v.pick(4, 4),
    step: v.pick(92, 41.5),
    w: v.pick(80, 36),
    h: v.pick(86, 62),
    size: v.pick(29, 19),
  };
  const runOf = (i: number) => s.ends.findIndex((end) => i < end);
  const tone = (i: number): Tone => {
    const r = runOf(i);
    if (s.done) return "done";
    if (r < 0) return "idle";
    return r === s.now && s.falling ? "focus" : toneOf(s.ends[r]);
  };
  const below = look.y + look.h / 2 + v.pick(54, 44);
  return (
    <>
      <Pill
        key="count"
        x={v.cx}
        y={look.y - look.h / 2 - v.pick(74, 60)}
        size={v.pick(20, 15)}
        text={ko ? `견줌 ${s.count}` : `compared ${s.count}`}
        tone={s.count ? "focus" : "idle"}
      />
      {rowActors(v, "row", s.line, look, {
        tone: (_, i) => tone(i),
        lift: (_, i) => s.now !== null && runOf(i) === s.now,
      })}
      {s.ends.map((end, r) => {
        const from = s.ends[r - 1] ?? 0;
        const down = r === s.now && s.falling;
        return (
          <Say
            key={`run${r}`}
            x={(slotX(look, n, from) + slotX(look, n, end - 1)) / 2}
            y={below}
            size={v.pick(20, 13)}
            text={
              s.done
                ? ko
                  ? "한 줄"
                  : "one line"
                : down
                  ? ko
                    ? "내려가는 줄"
                    : "going down"
                  : ko
                    ? `${end - from}장짜리 줄`
                    : `line of ${end - from}`
            }
            tone={(s.done ? "done" : down ? "focus" : toneOf(end)) as "done"}
          />
        );
      })}
    </>
  );
}

const SORTERS: Record<Sorter, { ko: string; en: string; when: { ko: string; en: string } }> = {
  insertion: {
    ko: "삽입 정렬",
    en: "insertion",
    when: { ko: "16장보다 적으면", en: "under 16" },
  },
  quick: { ko: "퀵 정렬", en: "quicksort", when: { ko: "그 밖에는", en: "otherwise" } },
  heap: { ko: "힙 정렬", en: "heapsort", when: { ko: "18겹이 되면", en: "18 deep" } },
};

function drawChoice(s: Choice, v: StageView, ko: boolean) {
  const order: readonly Sorter[] = ["insertion", "quick", "heap"];
  const step = v.pick(270, 128);
  const x = (i: number) => v.cx + (i - 1) * step;
  const top = v.cy - v.pick(104, 96);
  const below = v.cy + v.pick(92, 82);
  const now = sorterFor(s.size, s.depth, WHOLE);
  const groupH = v.pick(100, 80);
  const h = v.pick(84, 66);
  return (
    <>
      <Block
        key="group"
        x={v.cx}
        y={top}
        w={v.pick(240, 150)}
        h={groupH}
        size={v.pick(30, 21)}
        label={
          ko ? `${s.size.toLocaleString("en-US")}장` : `${s.size.toLocaleString("en-US")} cards`
        }
        sub={
          s.depth === 0
            ? ko
              ? "아직 안 가름"
              : "not split yet"
            : ko
              ? `${s.depth}겹 안쪽`
              : `${s.depth} splits deep`
        }
        tone={s.done ? "idle" : "focus"}
      />
      {order.map((sorter, i) => {
        const chosen = sorter === now && !s.done;
        const from = { x: v.cx + (i - 1) * v.pick(74, 46), y: top + groupH / 2 + v.pick(6, 5) };
        const to = { x: x(i), y: below - h / 2 - v.pick(42, 38) };
        return (
          <Wire
            key={`w${sorter}`}
            from={from}
            bend={
              i === 1
                ? undefined
                : [
                    { x: from.x, y: (from.y + to.y) / 2 },
                    { x: to.x, y: (from.y + to.y) / 2 },
                  ]
            }
            to={to}
            tone={chosen ? "active" : "idle"}
            active={chosen}
            dim={!chosen && !s.done}
          />
        );
      })}
      {order.map((sorter, i) => (
        <Say
          key={`when${sorter}`}
          x={x(i)}
          y={below - h / 2 - v.pick(24, 22)}
          size={v.pick(20, 13)}
          text={ko ? SORTERS[sorter].when.ko : SORTERS[sorter].when.en}
          dim={sorter !== now && !s.done}
        />
      ))}
      {order.map((sorter, i) => (
        <Block
          key={sorter}
          x={x(i)}
          y={below + v.pick(8, 8)}
          w={v.pick(210, 114)}
          h={h}
          size={v.pick(25, 16)}
          label={ko ? SORTERS[sorter].ko : SORTERS[sorter].en}
          tone={s.done ? "done" : sorter === now ? "active" : "idle"}
          lift={sorter === now && !s.done}
          dim={!s.met.includes(sorter)}
        />
      ))}
    </>
  );
}

export function SortsCombinedScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "여러 정렬을 섞어 쓰기" : "Sorts that work together"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "runs" ? drawRuns(s, v, ko) : drawChoice(s, v, ko))}
    </ScenePlayer>
  );
}
