"use client";

// 답을 적어 두기 (DSA-008). 파랑이 답을 기다리는 물음, 초록이 답을 얻은 것과 적어 둔 것, 주황이 방금 적거나 답을 낸 것, 보라가 종이에서 꺼낸 것이다.
import { Block, Pill, Say, ScenePlayer, Shelf, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { LEVELS, treeActors } from "../repeated-subproblems/tree-actors";
import { TOP, ways } from "../repeated-subproblems/stairs";
import { describe, scenarios, type MemoState } from "./frames";

type Of<V extends MemoState["view"]> = Extract<MemoState, { view: V }>;

/** 종이 한 줄: 칸마다 물음(작은 글)과 답(큰 글) */
function sheet(
  v: StageView,
  y: number,
  title: string,
  cells: readonly { key: string; name: string; answer?: number; tone: Tone; lift?: boolean }[],
  step: number,
  w: number,
) {
  const h = v.pick(56, 44);
  return [
    <Say
      key="sheet"
      x={v.cx}
      y={y - h / 2 - v.pick(25, 20)}
      size={v.pick(18, 13)}
      text={title}
      dim
    />,
    ...cells.map((c, i) => (
      <Block
        key={c.key}
        x={spread(v.cx, cells.length, step, i)}
        y={y}
        w={w}
        h={h}
        depth={v.pick(6, 4)}
        size={v.pick(23, 17)}
        label={c.answer === undefined ? "?" : String(c.answer)}
        sub={c.name}
        tone={c.tone}
        lift={c.lift ?? false}
      />
    )),
  ];
}

function notes(s: Of<"notes">, v: StageView, ko: boolean) {
  const h = v.pick(46, 36);
  const dy = v.pick(69, 58);
  const row = v.pick(56, 44);
  const gap = v.pick(56, 46);
  const total = (LEVELS - 1) * dy + h + gap + row;
  const top = (v.h - total) / 2 + h / 2;
  const done = s.noted.length === TOP;
  return (
    <>
      {treeActors(v, {
        cx: v.cx,
        top,
        dx: v.pick(98, 48),
        dy,
        w: v.pick(64, 37),
        h,
        size: v.pick(23, 17),
        show: (a) => done || s.asked.includes(a.path),
        tone: (a) =>
          !s.asked.includes(a.path)
            ? "ghost"
            : s.lookedUp.includes(a.path)
              ? "violet"
              : a.n === s.fresh
                ? "focus"
                : s.answered.includes(a.path)
                  ? "done"
                  : "active",
      })}
      {sheet(
        v,
        top + (LEVELS - 1) * dy + h / 2 + gap + row / 2,
        ko
          ? `종이: 적어 둔 답 (지금까지 ${s.asked.length}번 물음)`
          : `the sheet of answers (${s.asked.length} asked so far)`,
        Array.from({ length: TOP }, (_, i) => i + 1).map((n) => ({
          key: `p${n}`,
          name: ko ? `${n}칸` : `for ${n}`,
          answer: s.noted.includes(n) ? ways(n) : undefined,
          tone: n === s.fresh ? "focus" : s.noted.includes(n) ? "done" : "ghost",
          lift: n === s.fresh,
        })),
        v.pick(104, 62),
        v.pick(88, 53),
      )}
    </>
  );
}

function wait(s: Of<"wait">, v: StageView, ko: boolean) {
  const w = v.pick(300, 190);
  const h = v.pick(60, 50);
  const dy = v.pick(70, 58);
  const pillGap = v.pick(56, 46);
  const total = (s.highest - 1) * dy + h + pillGap;
  const floor = (v.h + total) / 2 - pillGap;
  const y = (i: number) => floor - h / 2 - i * dy;
  const top = s.stack.length - 1;
  return (
    <>
      <Shelf key="floor" x={v.cx} y={floor + v.pick(6, 5)} w={w + v.pick(70, 40)} />
      {s.stack.map((n, i) => (
        <Block
          key={`q${n}`}
          x={v.cx}
          y={y(i)}
          w={w}
          h={h}
          depth={v.pick(10, 6)}
          size={v.pick(23, 16)}
          mono={false}
          label={
            s.answered === n
              ? ko
                ? `${n}칸의 답 ${ways(n)}`
                : `answer for ${n}: ${ways(n)}`
              : i === top
                ? ko
                  ? `${n}칸은 몇 가지?`
                  : `how many for ${n}?`
                : ko
                  ? `${n}칸: ${n - 1}칸을 기다림`
                  : `${n} waits for ${n - 1}`
          }
          tone={s.answered === n ? "focus" : i === top ? "active" : "idle"}
          lift={i === top}
          from={{ x: v.cx, y: y(i) - v.pick(40, 30) }}
        />
      ))}
      <Pill
        key="say"
        x={v.cx}
        y={floor + pillGap}
        size={v.pick(19, 13)}
        text={ko ? `쌓인 높이 ${s.stack.length}` : `${s.stack.length} high`}
        tone={s.stack.length === s.highest ? "danger" : "idle"}
      />
    </>
  );
}

/** 두 칸 걸음을 한 번까지만 쓸 때의 물음 다섯: 칸 수, 남은 두 칸 걸음 수, 자리 */
const LIMIT = [
  { key: "m4", n: 4, left: 1, col: 0.25, row: 0 },
  { key: "m3", n: 3, left: 1, col: -0.75, row: 1 },
  { key: "m2b", n: 2, left: 0, col: 1.25, row: 1 },
  { key: "m2a", n: 2, left: 1, col: -1.25, row: 2 },
  { key: "m1", n: 1, left: 0, col: -0.25, row: 2 },
] as const;
const PARENT: Readonly<Record<string, string>> = { m3: "m4", m2b: "m4", m2a: "m3", m1: "m3" };
const ANSWER: Readonly<Record<string, number>> = { m3: 3, m2a: 2, m1: 1 };

function limit(s: Of<"limit">, v: StageView, ko: boolean) {
  const w = v.pick(150, 92);
  const h = v.pick(70, 56);
  const dy = v.pick(112, 92);
  const row = v.pick(56, 44);
  const gap = v.pick(70, 58);
  const total = 2 * dy + h + gap + row;
  const top = (v.h - total) / 2 + h / 2;
  const at = (key: string) => {
    const m = LIMIT.find((q) => q.key === key)!;
    return { x: v.cx + m.col * v.pick(200, 104), y: top + m.row * dy };
  };
  const shown = LIMIT.filter((m) =>
    m.key === "m4" ? true : m.key === "m2b" ? s.upTo > 1 : s.upTo,
  );
  const answer = (key: string) =>
    key === "m4" ? s.total || undefined : key === "m2b" ? s.taken : ANSWER[key];
  const tone = (key: string): Tone =>
    key === "m4"
      ? s.total
        ? s.wrong
          ? "danger"
          : "focus"
        : "active"
      : key === "m2b"
        ? s.full
          ? "done"
          : s.taken === 1
            ? "focus"
            : "violet"
        : "done";
  const left = (n: number) => (ko ? `두 칸 걸음 ${n}번` : `doubles: ${n}`);
  const cells = s.full
    ? [
        { key: "p1", name: ko ? "1칸, 0번" : "1, 0 left", answer: 1 },
        { key: "p2", name: ko ? "2칸, 1번" : "2, 1 left", answer: 2 },
        { key: "p2z", name: ko ? "2칸, 0번" : "2, 0 left", answer: 1 },
        { key: "p3", name: ko ? "3칸, 1번" : "3, 1 left", answer: 3 },
      ]
    : [1, 2, 3].map((n) => ({
        key: `p${n}`,
        name: ko ? `${n}칸` : `for ${n}`,
        answer: s.upTo ? n : undefined,
      }));
  return (
    <>
      {shown
        .filter((m) => PARENT[m.key])
        .map((m) => {
          const up = at(PARENT[m.key]);
          const me = at(m.key);
          return (
            <Wire
              key={`w${m.key}`}
              from={{ x: up.x, y: up.y + h / 2 }}
              to={{ x: me.x, y: me.y - h / 2 }}
            />
          );
        })}
      {shown.map((m) => {
        const got = answer(m.key);
        return (
          <Block
            key={m.key}
            x={at(m.key).x}
            y={at(m.key).y}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(21, 15)}
            mono={false}
            label={
              got === undefined
                ? ko
                  ? `${m.n}칸은?`
                  : `for ${m.n}?`
                : ko
                  ? `${m.n}칸: ${got}가지`
                  : `for ${m.n}: ${got}`
            }
            sub={left(m.left)}
            tone={tone(m.key)}
            lift={m.key === "m2b" && !s.full}
          />
        );
      })}
      {sheet(
        v,
        top + 2 * dy + h / 2 + gap + row / 2,
        s.full
          ? ko
            ? "종이: 칸 수와 쓸 수 있는 두 칸 걸음"
            : "the sheet: stairs, and double steps left"
          : ko
            ? "종이: 칸 수만 적음"
            : "the sheet: stairs only",
        cells.map((c) => ({
          ...c,
          tone:
            c.answer === undefined
              ? "ghost"
              : c.key === "p2" && s.taken === 2
                ? "violet"
                : c.key === "p2z"
                  ? "focus"
                  : "done",
        })),
        v.pick(s.full ? 158 : 120, s.full ? 95 : 90),
        v.pick(s.full ? 142 : 100, s.full ? 86 : 76),
      )}
    </>
  );
}

export function MemoizationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "답을 적어 두고 꺼내 쓰기" : "Writing answers down and reading them back"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "notes" ? notes(s, v, ko) : s.view === "wait" ? wait(s, v, ko) : limit(s, v, ko)
      }
    </ScenePlayer>
  );
}
