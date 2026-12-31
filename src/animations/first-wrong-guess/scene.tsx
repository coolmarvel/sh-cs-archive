"use client";

// 어림이 처음 틀린 곳 찾기 (DB-011). 주황이 어림과 지금 셈하는 것, 파랑이 실제 줄과 마디의 제 몫, 빨강이 크게 틀린 어림, 초록이 맞은 어림과 고친 계획, 보라가 통계, 회색이 아직 보지 않은 것과 아래의 몫이다.
import { Block, Pill, Say, lay, scene, type StageView, type Tone } from "@/components/stage";
import { PlanTree } from "../plan-is-a-tree/tree";
import {
  FIXED,
  NODES,
  REAL,
  SPEED,
  TIMES,
  UNKNOWN,
  WRONG,
  describe,
  firstWrong,
  own,
  scenarios,
  type FixState,
  type LookState,
  type NodeId,
  type TimeState,
} from "./frames";

const num = (n: number) => n.toLocaleString("en-US");

function drawLook(s: LookState, v: StageView, ko: boolean) {
  const side = v.pick(220, 95);
  const place: Record<NodeId, { x: number; y: number }> = {
    total: { x: v.cx, y: v.pick(92, 66) },
    join: { x: v.cx, y: v.pick(254, 206) },
    buys: { x: v.cx - side, y: v.pick(422, 350) },
    items: { x: v.cx + side, y: v.pick(422, 350) },
  };
  const now = s.seen.at(-1);
  return (
    <PlanTree
      w={v.pick(380, 182)}
      h={v.pick(96, 72)}
      size={v.pick(25, 14.5)}
      nodes={NODES.map((n) => {
        const seen = s.seen.includes(n.id);
        const wrong = n.guess !== n.real;
        const guess = ko ? `어림 ${num(n.guess)}` : `guess ${num(n.guess)}`;
        const real = ko ? `실제 ${num(n.real)}` : `real ${num(n.real)}`;
        const again = n.loops > 1 && seen;
        return {
          ...place[n.id],
          id: n.id,
          to: "to" in n ? n.to : undefined,
          label: n.text,
          sub: again
            ? ko
              ? `한 번에 ${n.real}줄, ${num(n.loops)}번`
              : `${n.real} row each, ${num(n.loops)} times`
            : s.ran
              ? `${guess}, ${real}`
              : guess,
          tone: seen ? (wrong ? "danger" : "done") : !s.ran && wrong ? "focus" : "idle",
          lift: n.id === now || (n.id === firstWrong && s.seen.includes(firstWrong)),
        };
      })}
    />
  );
}

function drawFix(s: FixState, v: StageView, ko: boolean) {
  const step = ["asked", "guess", "stats", "plan"].indexOf(s.at);
  const known = step >= 2;
  const wide = v.pick([330, 330], [180, 180]);
  const gap = v.pick(40, 12);
  const top = lay(v.cx, wide, gap);
  const pair = lay(v.cx, wide, gap);
  const y = v.pick(
    { ask: 104, note: 212, pair: 314, plan: 446 },
    { ask: 62, note: 156, pair: 256, plan: 374 },
  );
  const h = v.pick(84, 64);
  const share = `${UNKNOWN * 100}%`;
  return (
    <>
      {["lower(channel) = 'web'", "lower(country) = 'kr'"].map((text, i) => (
        <Block
          key={`ask-${i}`}
          {...top[i]}
          y={y.ask}
          h={h}
          size={v.pick(20, 12.5)}
          label={text}
          sub={step >= 1 && !known ? share : undefined}
          tone={known ? "idle" : "focus"}
        />
      ))}
      <Pill
        key={known ? "stats" : "none"}
        x={v.cx}
        y={y.note}
        size={v.pick(20, 13.5)}
        text={
          known
            ? ko
              ? "두 셈을 함께 본 통계"
              : "statistics on both"
            : ko
              ? "셈한 값의 통계 없음"
              : "no statistics on these"
        }
        tone={known ? "violet" : "idle"}
      />
      {(
        [
          [
            "guess",
            ko ? "어림한 줄 수" : "guessed rows",
            step === 0 ? undefined : known ? FIXED : WRONG,
          ],
          ["real", ko ? "실제 줄 수" : "real rows", step === 0 ? undefined : REAL],
        ] as const
      ).map(([id, name, n], i) => (
        <Block
          key={`pair-${id}`}
          {...pair[i]}
          y={y.pair}
          h={h}
          size={v.pick(26, 18)}
          label={n === undefined ? "" : num(n)}
          sub={n === undefined ? undefined : name}
          mono={false}
          tone={n === undefined ? "ghost" : i ? "active" : known ? "done" : "danger"}
          lift={i === 0 && (step === 1 || step === 2)}
        />
      ))}
      <Block
        key={step === 3 ? "plan-hash" : "plan-loop"}
        x={v.cx}
        y={y.plan}
        w={v.pick(330, 200)}
        h={h}
        size={v.pick(24, 16)}
        label={step === 3 ? "Hash Join" : "Nested Loop"}
        sub={`${num(step === 3 ? SPEED.fixed : SPEED.wrong)}${ko ? "ms" : " ms"}`}
        mono={false}
        tone={step === 3 ? "done" : step === 0 ? "idle" : "danger"}
        lift={step === 3}
        dim={step === 2}
      />
    </>
  );
}

function drawTime(s: TimeState, v: StageView, ko: boolean) {
  const left = v.pick(56, 14);
  const bars = v.pick({ x: 340, w: 470 }, { x: 14, w: 300 });
  const pitch = v.pick(86, 82);
  const y = (i: number) => v.pick(106, 66) + i * pitch;
  const h = v.pick(42, 28);
  const gap = 3;
  const wide = (ms: number) => (ms / TIMES[0].ms) * bars.w;
  const top = Math.max(...TIMES.map((_, i) => own(i)));
  const all = s.split.length === TIMES.length;
  const now = all ? TIMES.findIndex((_, i) => own(i) === top) : s.split.at(-1);
  return (
    <>
      {TIMES.map((t, i) => {
        const split = s.split.includes(i);
        const mine = own(i);
        const below = t.ms - mine;
        const line = y(i);
        const bar = v.pick(line, line + 24);
        const rest = split && below > 0 ? wide(below) - gap : 0;
        const start = bars.x + (split && below > 0 ? wide(below) : 0);
        const tone: Tone = !split ? "idle" : i === now ? (all ? "danger" : "focus") : "active";
        return [
          <Say
            key={`name-${t.id}`}
            x={left + t.depth * v.pick(22, 14)}
            y={line}
            size={v.pick(20, 14)}
            text={t.text}
            anchor="start"
            mono
          />,
          rest > 0 ? (
            <Block
              key={`below-${t.id}`}
              x={bars.x + rest / 2}
              y={bar}
              w={rest}
              h={h}
              tone="idle"
              dim
            />
          ) : null,
          <Block
            key={`own-${t.id}`}
            x={start + wide(split ? mine : t.ms) / 2}
            y={bar}
            w={Math.max(wide(split ? mine : t.ms), 7)}
            h={h}
            tone={tone}
            lift={i === now}
          />,
          <Say
            key={`ms-${t.id}`}
            x={v.pick(904, 386)}
            y={bar}
            size={v.pick(19, 13)}
            text={(split ? mine : t.ms).toFixed(1)}
            anchor="end"
            tone={!split ? undefined : i === now ? (all ? "danger" : "focus") : "active"}
          />,
        ];
      })}
      <Say
        key="unit"
        x={v.pick(904, 386)}
        y={v.pick(56, 30)}
        size={v.pick(17, 12.5)}
        text={
          s.split.length
            ? ko
              ? "ms, 색칠한 것은 그 마디만"
              : "ms, colored: this node only"
            : ko
              ? "ms, 아래까지 넣은 시간"
              : "ms, with everything below"
        }
        anchor="end"
        dim
      />
    </>
  );
}

export default scene(
  { ko: "어림이 처음 틀린 곳 찾기", en: "Find the first wrong guess" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "look"
      ? drawLook(s, v, ko)
      : s.kind === "fix"
        ? drawFix(s, v, ko)
        : drawTime(s, v, ko),
);
