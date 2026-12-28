"use client";

// 조인 방법 고르기 (DB-010). 초록이 가장 빠르거나 고른 방법, 회색이 나머지, 보라가 통계, 주황이 주문 건수와 어림한 줄 수, 빨강이 틀린 어림 때문에 오래 걸린 시간, 파랑이 실제 줄 수, 남색이 이름표, 점선이 아직 모르는 칸이다.
import { Block, Pill, Say, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  PLAN,
  STALE,
  TIMES,
  WAYS,
  cheapest,
  describe,
  scenarios,
  type ChooseState,
  type Way,
} from "./frames";

type Of<V extends ChooseState["view"]> = Extract<ChooseState, { view: V }>;

const wayName = (w: Way, ko: boolean) =>
  w === "loop"
    ? ko
      ? "중첩 루프"
      : "nested loop"
    : w === "merge"
      ? ko
        ? "병합 조인"
        : "merge join"
      : ko
        ? "해시 조인"
        : "hash join";

const count = (n: number, ko: boolean) =>
  ko
    ? n % 10_000 === 0
      ? `${n / 10_000}만`
      : n.toLocaleString("en-US")
    : n.toLocaleString("en-US");

function race(s: Of<"race">, v: StageView, ko: boolean) {
  const nameW = v.pick(160, 98);
  const room = v.pick(520, 170);
  const h = v.pick(60, 48);
  const step = h + v.pick(24, 20);
  const gap = v.pick(20, 12);
  const left = v.cx - (nameW + gap + room + v.pick(60, 40)) / 2;
  const barX = left + nameW + gap;
  const top = v.cy + v.pick(10, 8);
  const y = (i: number) => spread(top + v.pick(24, 20), WAYS.length, step, i);
  const t = s.size ? TIMES[s.size] : undefined;
  const longest = t ? Math.max(...WAYS.map((w) => t[w])) : 1;
  const best = t ? cheapest(t) : undefined;
  return (
    <>
      <Pill
        key="size"
        x={v.cx}
        y={y(0) - h / 2 - v.pick(46, 38)}
        size={v.pick(22, 15)}
        text={
          s.size
            ? ko
              ? `주문 ${count(s.size, ko)}${s.size === 10 ? "" : " "}건`
              : `${count(s.size, ko)} orders`
            : ko
              ? "주문 몇 건?"
              : "how many orders?"
        }
        tone={s.size ? "focus" : "idle"}
      />
      {WAYS.map((w, i) => {
        const len = t ? Math.max(v.pick(14, 9), (t[w] / longest) * room) : room;
        return [
          <Block
            key={`${w}-name`}
            x={left + nameW / 2}
            y={y(i)}
            w={nameW}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(21, 14)}
            mono={false}
            label={wayName(w, ko)}
            tone="dark"
          />,
          <Block
            key={`${w}-bar`}
            x={barX + len / 2}
            y={y(i)}
            w={len}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(20, 14)}
            mono={false}
            label={t ? undefined : "?"}
            tone={t ? (w === best ? "done" : "idle") : "ghost"}
          />,
          t ? (
            <Say
              key={`${w}-time`}
              x={barX + len + v.pick(24, 14)}
              y={y(i)}
              size={v.pick(20, 14)}
              anchor="start"
              text={`${t[w].toLocaleString("en-US")}ms`}
              tone={w === best ? "done" : "idle"}
            />
          ) : null,
        ];
      })}
    </>
  );
}

function plan(s: Of<"plan">, v: StageView, ko: boolean) {
  const w = v.pick(230, 300);
  const h = v.pick(110, 62);
  const best = cheapest(PLAN.cost);
  const spots = v.pick(
    [
      { x: 165, y: v.cy },
      { x: 460, y: v.cy },
    ],
    [
      { x: v.cx, y: v.cy - 150 },
      { x: v.cx, y: v.cy - 42 },
    ],
  );
  const costW = v.pick(210, 116);
  const costH = v.pick(76, 62);
  const cost = (i: number) =>
    v.pick(
      { x: 780, y: spread(v.cy, 3, costH + 24, i) },
      { x: spread(v.cx, 3, costW + 12, i), y: v.cy + 88 },
    );
  return (
    <>
      <Block
        key="stats"
        {...spots[0]}
        w={w}
        h={h}
        depth={v.pick(9, 5)}
        size={v.pick(23, 16)}
        mono={false}
        label={ko ? "통계: 주문 100만 줄" : "stats: 1,000,000 orders"}
        sub={ko ? "번호 1 ~ 100만, 고르게" : "numbers 1 to 1,000,000, even"}
        tone="violet"
        lift={s.step === 0}
      />
      <Block
        key="rows"
        {...spots[1]}
        w={v.pick(220, 300)}
        h={h}
        depth={v.pick(9, 5)}
        size={v.pick(23, 16)}
        mono={false}
        label={
          s.step >= 1
            ? ko
              ? `어림 ${count(PLAN.guess, ko)}줄`
              : `guess: ${count(PLAN.guess, ko)} rows`
            : "?"
        }
        sub={s.step >= 1 ? (ko ? "번호가 10만 이하인 주문" : "numbered up to 100,000") : undefined}
        tone={s.step >= 1 ? "focus" : "ghost"}
        lift={s.step === 1}
      />
      <Wire
        key="w0"
        from={v.pick(
          { x: spots[0].x + w / 2 + 14, y: v.cy },
          { x: v.cx, y: spots[0].y + h / 2 + 5 },
        )}
        to={v.pick({ x: spots[1].x - 110 - 6, y: v.cy }, { x: v.cx, y: spots[1].y - h / 2 - 9 })}
        tone="focus"
        active={s.step >= 1}
        arrow
      />
      {WAYS.map((x, i) => {
        const at = cost(i);
        const chosen = s.step >= 3 && x === best;
        return [
          <Wire
            key={`w-${x}`}
            from={v.pick(
              { x: spots[1].x + 110 + 14, y: v.cy },
              { x: v.cx, y: spots[1].y + h / 2 + 5 },
            )}
            to={v.pick({ x: at.x - costW / 2 - 6, y: at.y }, { x: at.x, y: at.y - costH / 2 - 9 })}
            tone={chosen ? "done" : "focus"}
            active={s.step === 2 || chosen}
            arrow
          />,
          <Block
            key={`cost-${x}`}
            {...at}
            w={costW}
            h={costH}
            depth={v.pick(8, 5)}
            size={v.pick(22, 14)}
            mono={false}
            label={s.step >= 2 ? wayName(x, ko) : "?"}
            sub={
              s.step === 4
                ? `${PLAN.ms[x]}ms`
                : s.step >= 2
                  ? ko
                    ? `비용 ${count(PLAN.cost[x], ko)}`
                    : `cost ${count(PLAN.cost[x], ko)}`
                  : undefined
            }
            tone={s.step >= 2 ? (chosen ? "done" : "idle") : "ghost"}
            lift={chosen}
            dim={s.step === 3 && !chosen}
          />,
        ];
      })}
    </>
  );
}

function stale(s: Of<"stale">, v: StageView, ko: boolean) {
  const labelW = v.pick(170, 86);
  const w = v.pick(250, 134);
  const h = v.pick(66, 54);
  const gapX = v.pick(24, 12);
  const step = h + v.pick(20, 16);
  const total = labelW + 2 * w + 2 * gapX;
  const left = v.cx - total / 2;
  const x = (c: number) =>
    c ? left + labelW + gapX + w / 2 + (c - 1) * (w + gapX) : left + labelW / 2;
  const middle = v.cy - v.pick(26, 22);
  const y = (r: number) => spread(middle, 4, step, r);
  const heads = [
    { key: "old", text: ko ? "어제 낸 통계" : "yesterday's stats", on: true },
    { key: "fresh", text: ko ? "새로 낸 통계" : "new stats", on: s.step === 3 },
  ] as const;
  const secs = (ms: number) => (ms > 1000 ? Math.round(ms / 1000) : (ms / 1000).toFixed(3));
  const rows = [
    {
      key: "guess",
      label: ko ? "어림" : "guess",
      old: s.step >= 1 ? guess(STALE.old.guess, ko) : undefined,
      fresh: guess(STALE.fresh.guess, ko),
      tone: "focus" as Tone,
    },
    {
      key: "way",
      label: ko ? "방법" : "way",
      old: s.step >= 1 ? wayName(STALE.old.way, ko) : undefined,
      fresh: wayName(STALE.fresh.way, ko),
      tone: "idle" as Tone,
    },
    {
      key: "time",
      label: ko ? "시간" : "time",
      old: s.step >= 2 ? (ko ? `${secs(STALE.old.ms)}초` : `${secs(STALE.old.ms)} s`) : undefined,
      fresh: ko ? `${secs(STALE.fresh.ms)}초` : `${secs(STALE.fresh.ms)} s`,
      tone: "danger" as Tone,
    },
  ];
  return (
    <>
      {heads.map((c, i) => (
        <Block
          key={`h-${c.key}`}
          x={x(i + 1)}
          y={y(0)}
          w={w}
          h={h}
          depth={v.pick(8, 5)}
          size={v.pick(21, 14)}
          mono={false}
          label={c.on ? c.text : "?"}
          tone={c.on ? "violet" : "ghost"}
        />
      ))}
      {rows.map((r, i) => [
        <Block
          key={`l-${r.key}`}
          x={x(0)}
          y={y(i + 1)}
          w={labelW}
          h={h}
          depth={v.pick(8, 5)}
          size={v.pick(21, 14)}
          mono={false}
          label={r.label}
          tone="dark"
        />,
        <Block
          key={`o-${r.key}`}
          x={x(1)}
          y={y(i + 1)}
          w={w}
          h={h}
          depth={v.pick(8, 5)}
          size={v.pick(21, 14)}
          mono={false}
          label={r.old}
          tone={r.old ? r.tone : "ghost"}
          lift={r.key === "time" && s.step === 2}
        />,
        <Block
          key={`f-${r.key}`}
          x={x(2)}
          y={y(i + 1)}
          w={w}
          h={h}
          depth={v.pick(8, 5)}
          size={v.pick(21, 14)}
          mono={false}
          label={s.step === 3 ? r.fresh : undefined}
          tone={s.step === 3 ? (r.key === "guess" ? "focus" : "done") : "ghost"}
          lift={r.key === "time" && s.step === 3}
        />,
      ])}
      <Pill
        key="real"
        x={v.cx}
        y={y(3) + h / 2 + v.pick(44, 34)}
        size={v.pick(20, 13)}
        text={ko ? "실제: 주문 1만 줄, 문의 1만 줄" : "in fact: 10,000 orders, 10,000 calls"}
        tone="active"
      />
    </>
  );
}

const guess = (n: number, ko: boolean) =>
  ko
    ? `${count(n, ko)}${n === 1 ? "" : " "}줄씩`
    : `${count(n, ko)} ${n === 1 ? "row each" : "rows each"}`;

export function ChoosingAJoinScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "세 방법 가운데 고르기" : "Choosing one of three ways"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "race" ? race(s, v, ko) : s.view === "plan" ? plan(s, v, ko) : stale(s, v, ko)
      }
    </ScenePlayer>
  );
}
