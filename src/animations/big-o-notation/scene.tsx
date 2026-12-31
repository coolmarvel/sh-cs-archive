"use client";

// 빅오: 끝에 남는 것만 적는다 (DSA-011). 첫 시나리오와 직접 입력의 막대는 걸음 전체를 100% 로 놓고 항마다 나눈 것이다:
// 보라는 n² 항, 청록은 n 항, 회색은 상수. 둘째는 4n² 을 빨간 세로선으로 놓고 넘은 만큼을 주황으로 칠한다.
// 셋째는 두 방법을 긴 쪽에 맞춰 견준다.
import { Bars, Block, Pill, Say, barsHeight, lay, scene, type StageView } from "@/components/stage";
import {
  CEILING,
  HEAVY,
  LINE_NS,
  NS,
  OURS,
  RACE_NS,
  input,
  parts,
  scenarios,
  steps,
  type BigOState,
  type CeilingState,
  type RaceState,
  type ShareState,
} from "./frames";

const num = (n: number) => n.toLocaleString("en-US");

/** 선 4n² 을 1 로 놓았을 때 우리 걸음의 크기 */
const over = (n: number) => steps(OURS, n) / (CEILING * n * n);

/** 맨 아래의 결론 */
const verdict = (v: StageView, text: string, done: boolean) => (
  <Pill
    key="verdict"
    x={v.cx}
    y={v.pick(482, 420)}
    text={text}
    size={v.pick(24, 16)}
    tone={done ? "done" : "idle"}
  />
);

function drawShare(s: ShareState, v: StageView) {
  const [a, b, c] = s.terms;
  const widths = v.pick([130, 26, 130, 26, 130], [78, 16, 78, 16, 78]);
  const spots = lay(v.cx, widths, v.pick(10, 5));
  const y = v.pick(82, 62);
  const h = v.pick(60, 42);
  const terms = [
    { key: "square", label: a === 1 ? "n²" : `${a}n²`, tone: "violet" as const },
    { key: "line", label: b === 1 ? "n" : `${b}n`, tone: "teal" as const },
    { key: "flat", label: num(c), tone: "idle" as const },
  ];
  const bar = { h: v.pick(38, 28), gap: v.pick(22, 18) };
  return (
    <>
      {terms.map(({ key, label, tone }, i) => (
        <Block
          key={key}
          {...spots[i * 2]}
          y={y}
          h={h}
          size={v.pick(28, 19)}
          mono={false}
          label={label}
          tone={tone}
          lift={s.done && i === 0}
          dim={s.done && i > 0}
        />
      ))}
      {[1, 3].map((i) => (
        <Say key={`plus${i}`} x={spots[i].x} y={y} text="+" size={v.pick(26, 18)} />
      ))}
      <Bars
        id="share"
        top={v.pick(146, 108)}
        {...bar}
        size={v.pick(19, 12.5)}
        full={100}
        widest={{ name: "n = 10,000", note: num(steps([99, 99, 99], NS[NS.length - 1])) }}
        rows={NS.map((n, i) => {
          const seen = i < s.ns.length;
          const all = steps(s.terms, n);
          return {
            id: String(n),
            name: `n = ${num(n)}`,
            dim: !seen,
            note: seen ? num(all) : "",
            parts: seen
              ? parts(s.terms, n).map((size, k) => ({
                  id: terms[k].key,
                  size: (size / all) * 100,
                  tone: s.done && k === 0 ? ("done" as const) : terms[k].tone,
                }))
              : [],
          };
        })}
      />
      {verdict(v, s.done ? "O(n²)" : "O(?)", s.done)}
    </>
  );
}

function drawCeiling(s: CeilingState, v: StageView, ko: boolean) {
  return (
    <>
      <Bars
        id="line"
        top={v.pick(104, 78)}
        h={v.pick(36, 26)}
        gap={v.pick(20, 16)}
        size={v.pick(19, 12.5)}
        full={over(LINE_NS[0])}
        widest={{ name: "n = 100", note: "32,100 < 40,000" }}
        mark={{ at: 1, label: ko ? "선 4n²" : "the line 4n²", tone: "danger" }}
        rows={LINE_NS.map((n, i) => {
          const seen = i < s.ns.length;
          const share = over(n);
          return {
            id: String(n),
            name: `n = ${n}`,
            dim: !seen,
            note: seen
              ? `${num(steps(OURS, n))} ${share > 1 ? ">" : "<"} ${num(CEILING * n * n)}`
              : "",
            parts: seen
              ? [
                  { id: "in", size: Math.min(share, 1), tone: s.done ? "done" : "active" },
                  { id: "over", size: Math.max(share - 1, 0), tone: "focus" },
                ]
              : [],
          };
        })}
      />
      {verdict(v, s.done ? "O(n²)" : ko ? "3n² + 20n + 100 걸음" : "3n² + 20n + 100 steps", s.done)}
    </>
  );
}

function drawRace(s: RaceState, v: StageView, ko: boolean) {
  const bar = { h: v.pick(26, 20), gap: v.pick(13, 9) };
  const block = barsHeight(2, bar.h, bar.gap) + v.pick(32, 26);
  const top = v.pick(58, 40);
  return (
    <>
      {RACE_NS.map((n, i) => {
        const seen = i < s.ns.length;
        const [a, b] = [HEAVY * n, n * n];
        const most = Math.max(a, b);
        // 끝에서는 A 가 앞선 자리를 초록으로 짚는다
        const ahead = s.done && a < b;
        return (
          <Bars
            key={`race${n}`}
            id={`race${n}`}
            top={top + i * block}
            {...bar}
            size={v.pick(18, 12)}
            full={1}
            widest={{ name: "n = 10,000  A", note: "100,000,000" }}
            rows={[
              {
                id: "a",
                name: `n = ${num(n)}  A`,
                dim: !seen,
                note: seen ? num(a) : "",
                parts: seen ? [{ size: a / most, tone: ahead ? "done" : "teal" }] : [],
              },
              {
                id: "b",
                name: "B",
                dim: !seen,
                note: seen ? num(b) : "",
                parts: seen ? [{ size: b / most, tone: "violet" }] : [],
              },
            ]}
          />
        );
      })}
      {verdict(
        v,
        s.done
          ? ko
            ? "n 이 크면 O(n) 이 이긴다"
            : "for a large n, O(n) wins"
          : ko
            ? "A 100n, B n² 걸음"
            : "A 100n, B n² steps",
        s.done,
      )}
    </>
  );
}

const draw = (s: BigOState, v: StageView, ko: boolean) =>
  s.kind === "share"
    ? drawShare(s, v)
    : s.kind === "ceiling"
      ? drawCeiling(s, v, ko)
      : drawRace(s, v, ko);

export default scene(
  { ko: "n 이 커지면 무엇이 남나", en: "What is left as n grows" },
  { scenarios, input },
  draw,
);
