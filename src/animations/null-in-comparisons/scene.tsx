"use client";

// NULL 은 무엇과도 같지 않다 (DB-001). 초록이 참과 남은 줄, 회색이 거짓, 보라가 NULL 과 모름, 빨강이 조건에 걸려 빠진 줄, 주황이 지금 묻는 것과 새로 적은 답이다.
import { Block, Say, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS, truthWord, type Truth } from "../join-pairs-rows/shop";
import {
  COMPARES,
  OPS,
  TESTS,
  VALUES,
  describe,
  kindOf,
  scenarios,
  type NullState,
} from "./frames";

type Of<V extends NullState["view"]> = Extract<NullState, { view: V }>;

const toneOf = (t: Truth): Tone => (t === null ? "violet" : t ? "done" : "idle");

function compare(s: Of<"compare">, v: StageView, ko: boolean) {
  if (!s.shown) {
    const cards = [
      { key: "zero", label: "0", sub: ko ? "값이 0" : "the value 0", tone: "idle" as Tone },
      { key: "empty", label: "''", sub: ko ? "빈 글" : "an empty text", tone: "idle" as Tone },
      { key: "null", label: "NULL", sub: ko ? "모르는 값" : "not known", tone: "violet" as Tone },
    ];
    return (
      <>
        {cards.map((c, i) => (
          <Block
            key={c.key}
            x={spread(v.cx, 3, v.pick(260, 124), i)}
            y={v.cy}
            w={v.pick(216, 108)}
            h={v.pick(128, 92)}
            size={v.pick(34, 22)}
            label={c.label}
            sub={c.sub}
            tone={c.tone}
            lift={c.key === "null"}
          />
        ))}
      </>
    );
  }
  const h = v.pick(60, 50);
  const step = h + v.pick(20, 18);
  const w = v.pick(330, 190);
  const answerW = v.pick(180, 104);
  const gap = v.pick(90, 52);
  const left = v.cx - (w + gap + answerW) / 2;
  return (
    <>
      {COMPARES.map((c, i) => {
        const on = i < s.shown;
        const y = spread(v.cy, COMPARES.length, step, i);
        const fresh = i === s.shown - 1 || (s.shown === 2 && i === 0);
        return [
          <Block
            key={`q${i}`}
            x={left + w / 2}
            y={y}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(25, 17)}
            label={on ? c.text : undefined}
            tone={on ? "dark" : "ghost"}
          />,
          on ? (
            <Wire
              key={`w${i}`}
              from={{ x: left + w + v.pick(14, 9), y }}
              to={{ x: left + w + gap - v.pick(6, 4), y }}
              tone={toneOf(c.answer)}
              active={fresh}
              arrow
            />
          ) : null,
          <Block
            key={`a${i}`}
            x={left + w + gap + answerW / 2}
            y={y}
            w={answerW}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(23, 15)}
            mono={false}
            label={on ? truthWord(c.answer, ko) : undefined}
            tone={on ? toneOf(c.answer) : "ghost"}
            lift={on && fresh}
          />,
        ];
      })}
    </>
  );
}

function filter(s: Of<"filter">, v: StageView, ko: boolean) {
  const test = TESTS[s.test];
  const h = v.pick(58, 48);
  const step = h + v.pick(16, 14);
  const cols = [v.pick(190, 104), v.pick(180, 100), v.pick(200, 108)];
  const gap = v.pick(56, 28);
  const total = cols.reduce((a, b) => a + b, 0) + gap * 2;
  const left = v.cx - total / 2;
  const x = (c: number) => left + cols.slice(0, c).reduce((a, b) => a + b + gap, 0) + cols[c] / 2;
  const top = v.cy - (h + v.pick(26, 22) + ORDERS.length * step - (step - h)) / 2;
  const y = (i: number) => top + h + v.pick(26, 22) + h / 2 + i * step;
  return (
    <>
      <Block
        key="test"
        x={v.cx}
        y={top + h / 2 - v.pick(4, 2)}
        w={v.pick(430, 270)}
        h={h}
        depth={v.pick(8, 5)}
        size={v.pick(24, 16)}
        label={ko ? `손님 ${test.text}` : `customer ${test.text}`}
        mono={!ko}
        tone="focus"
      />
      {ORDERS.map((o, i) => {
        const t = test.ask(o);
        const stays = t === true;
        return [
          <Block
            key={`o${o.id}`}
            x={x(0)}
            y={y(i)}
            w={cols[0]}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(22, 14)}
            mono={false}
            label={ko ? `주문 ${o.id}` : `order ${o.id}`}
            sub={
              o.customer === null
                ? ko
                  ? "손님 NULL"
                  : "customer NULL"
                : ko
                  ? `손님 ${o.customer}번`
                  : `customer ${o.customer}`
            }
            tone="dark"
          />,
          <Block
            key={`t${o.id}`}
            x={x(1)}
            y={y(i)}
            w={cols[1]}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(22, 15)}
            mono={false}
            label={truthWord(t, ko)}
            tone={toneOf(t)}
          />,
          <Block
            key={`r${o.id}`}
            x={x(2)}
            y={y(i)}
            w={cols[2]}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(22, 15)}
            mono={false}
            label={
              s.cut ? (stays ? (ko ? "남는다" : "stays") : ko ? "빠진다" : "left out") : undefined
            }
            tone={s.cut ? (stays ? "done" : "danger") : "ghost"}
            lift={s.cut && stays}
          />,
        ];
      })}
    </>
  );
}

function logic(s: Of<"logic">, v: StageView, ko: boolean) {
  const order = ["known", "decided", "open"] as const;
  const w = v.pick(160, 84);
  const h = v.pick(76, 62);
  const gx = v.pick(16, 9);
  const gy = v.pick(16, 13);
  const x = (c: number) => spread(v.cx, 4, w + gx, c);
  const y = (r: number) => spread(v.cy, 4, h + gy, r);
  const head = (key: string, cx: number, cy: number, t: Truth) => (
    <Block
      key={key}
      x={cx}
      y={cy}
      w={w}
      h={h}
      depth={v.pick(8, 5)}
      size={v.pick(23, 15)}
      mono={false}
      label={truthWord(t, ko)}
      tone="dark"
    />
  );
  return (
    <>
      <Say key="op" x={x(0)} y={y(0)} size={v.pick(32, 20)} text={s.op} tone="focus" mono />
      {VALUES.map((t, i) => [head(`c${i}`, x(i + 1), y(0), t), head(`r${i}`, x(0), y(i + 1), t)])}
      {VALUES.map((a, r) =>
        VALUES.map((b, c) => {
          const kind = kindOf(s.op, a, b);
          const on = order.indexOf(kind) <= order.indexOf(s.upTo);
          const answer = OPS[s.op](a, b);
          return (
            <Block
              key={`${s.op}${r}${c}`}
              x={x(c + 1)}
              y={y(r + 1)}
              w={w}
              h={h}
              depth={v.pick(8, 5)}
              size={v.pick(23, 15)}
              mono={false}
              label={on ? truthWord(answer, ko) : undefined}
              tone={on ? toneOf(answer) : "ghost"}
              lift={on && kind === s.upTo && kind !== "known"}
            />
          );
        }),
      )}
    </>
  );
}

export function NullInComparisonsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "모르는 값과 견주면" : "Comparing with a value we do not know"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "compare"
          ? compare(s, v, ko)
          : s.view === "filter"
            ? filter(s, v, ko)
            : logic(s, v, ko)
      }
    </ScenePlayer>
  );
}
