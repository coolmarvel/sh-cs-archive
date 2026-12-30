"use client";

// 하나를 깔았는데 여럿이 따라온다 (OS-023). 첫 장면은 이름표를 따라가는 그림이다: 주황은 지금 읽는 것, 파랑은 깔 것, 어두운 것은 이미 깔린 것.
// 둘째 장면은 둘 가운데 하나를 고르는 자리, 셋째 장면은 필요한 정도 셋과 apt 가 하는 일이다.
import { Block, Pill, Wire, lay, scene, type StageView, type Tone } from "@/components/stage";
import { packs } from "./packs";
import {
  describe,
  order,
  scenarios,
  type ChoiceState,
  type Field,
  type GraphState,
  type Name,
  type Result,
  type StrengthState,
} from "./frames";

type Words = (ko: string, en: string) => string;

function graph(s: GraphState, v: StageView, say: Words) {
  const spots: Record<Name, { x: number; y: number }> = v.pick(
    {
      shop: { x: 140, y: 280 },
      cart: { x: 380, y: 186 },
      libtext1: { x: 620, y: 186 },
      libcoin1: { x: 620, y: 374 },
      libc6: { x: 834, y: 280 },
    },
    {
      shop: { x: 200, y: 112 },
      cart: { x: 104, y: 202 },
      libtext1: { x: 104, y: 294 },
      libcoin1: { x: 296, y: 294 },
      libc6: { x: 200, y: 378 },
    },
  );
  const turn = s.show === "order" ? order(s.found[0], s.here) : [];
  const toneOf = (name: Name): Tone =>
    s.here.includes(name)
      ? "dark"
      : s.reading.includes(name)
        ? "focus"
        : turn.length
          ? "done"
          : "active";
  const under = (name: Name) =>
    s.here.includes(name)
      ? say("이미 깔림", "installed")
      : turn.length
        ? say(`${turn.indexOf(name) + 1}번째`, `no. ${turn.indexOf(name) + 1}`)
        : s.show === "marks"
          ? name === s.found[0]
            ? say("시킨 것", "asked for")
            : say("따라온 것", "came along")
          : undefined;
  return packs(
    v,
    s.found.map((name) => ({
      name,
      ...spots[name],
      sub: under(name),
      tone: toneOf(name),
      lift: s.reading.includes(name) || (s.show === "marks" && name === s.found[0]),
    })),
    (from) => (s.read.includes(from) ? { active: s.reading.includes(from), tone: "focus" } : null),
  );
}

function choice(s: ChoiceState, v: StageView, say: Words) {
  const mid = v.pick(280, 212);
  const who = v.pick({ x: 150, y: mid }, { x: 200, y: 116 });
  const line = v.pick({ x: 430, y: mid }, { x: 200, y: mid });
  const spots = v.pick(
    [
      { x: 778, y: 190 },
      { x: 778, y: 370 },
    ],
    [
      { x: 104, y: 318 },
      { x: 296, y: 318 },
    ],
  );
  const h = v.pick(76, 54);
  const size = v.pick(22, 14);
  return (
    <>
      <Wire key="road-line" from={who} to={line} arrow active tone="focus" />
      {s.options.map((name, i) => {
        const chosen = s.picked === name;
        return (
          <Wire
            key={`road-${s.who}-${name}`}
            from={line}
            to={spots[i]}
            straight
            arrow
            active={chosen}
            dim={s.picked !== null && !chosen}
            tone="done"
          />
        );
      })}
      <Block
        key={`who-${s.who}`}
        {...who}
        w={v.pick(180, 130)}
        h={h}
        size={size}
        label={s.who}
        tone="active"
      />
      <Block
        key={`line-${s.line}`}
        {...line}
        w={v.pick(256, 190)}
        h={h}
        size={size}
        label={s.line}
        sub={
          s.virtual ? say("이름뿐인 패키지", "a name, no file") : say("하나면 된다", "one will do")
        }
        tone={s.virtual ? "ghost" : "focus"}
      />
      {s.options.map((name, i) => {
        const chosen = s.picked === name;
        const have = s.have.includes(name);
        return (
          <Block
            key={`option-${name}`}
            {...spots[i]}
            w={v.pick(220, 150)}
            h={h}
            size={size}
            label={name}
            sub={
              have
                ? say("이미 깔림", "installed")
                : chosen
                  ? say("깐다", "install this")
                  : s.virtual
                    ? say("pay-api 를 내놓음", "provides pay-api")
                    : undefined
            }
            tone={chosen ? "done" : "idle"}
            dim={s.picked !== null && !chosen}
            lift={chosen}
          />
        );
      })}
    </>
  );
}

const TREATED: Record<Result, Tone> = { install: "done", mention: "idle", skip: "danger" };

function strength(s: StrengthState, v: StageView, say: Words) {
  const cols = v.pick(lay(v.cx, [290, 230, 230], 50), lay(v.cx, [140, 108, 84], 22));
  const h = v.pick(76, 60);
  const y = (i: number) => v.pick(190, 134) + i * v.pick(96, 82);
  const gap = v.pick(5, 2);
  const why: Record<Field, string> = {
    Depends: say("없으면 못 돈다", "cannot run without"),
    Recommends: say("보통 함께 쓴다", "usually together"),
    Suggests: say("있으면 더 좋다", "nice to have"),
  };
  const told: Record<Result, string> = {
    install: say("깐다", "installed"),
    mention: say("알려만 준다", "mentioned"),
    skip: say("뺀다", "left out"),
  };
  return s.rows.flatMap(({ field, name, result }, i) => {
    const edge = (c: number, side: 1 | -1) => ({
      x: cols[c].x + side * (cols[c].w / 2 + gap),
      y: y(i),
    });
    const tone = result ? TREATED[result] : "ghost";
    return [
      <Wire
        key={`road-name-${field}`}
        from={edge(0, 1)}
        to={edge(1, -1)}
        free
        arrow
        active={s.now === field}
        tone="focus"
      />,
      <Wire
        key={`road-result-${field}`}
        from={edge(1, 1)}
        to={edge(2, -1)}
        free
        arrow
        active={result === "install" || result === "skip"}
        dim={result === null}
        broken={result === "skip"}
        tone={result === "skip" ? "danger" : "done"}
      />,
      <Block
        key={`field-${field}`}
        {...cols[0]}
        y={y(i)}
        h={h}
        size={v.pick(22, 14)}
        label={field}
        sub={why[field]}
        tone={s.now === field ? "focus" : "dark"}
      />,
      <Block
        key={`name-${field}`}
        {...cols[1]}
        y={y(i)}
        h={h}
        size={v.pick(21, 13.5)}
        label={name}
        tone="idle"
      />,
      <Block
        key={`result-${field}-${result ?? ""}`}
        {...cols[2]}
        y={y(i)}
        h={h}
        size={v.pick(20, 13)}
        mono={false}
        label={result ? told[result] : undefined}
        tone={tone}
        lift={s.now === field && result !== null}
      />,
    ];
  });
}

export default scene(
  {
    ko: "이름표를 따라가며 함께 깔 것을 모으기",
    en: "Collecting what comes along by following the labels",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 42)}
          w={v.pick(620, 372)}
          h={v.pick(52, 42)}
          size={v.pick(22, s.command.length > 34 ? 13 : 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        {s.view === "graph"
          ? graph(s, v, say)
          : s.view === "choice"
            ? choice(s, v, say)
            : strength(s, v, say)}
        {s.said ? (
          <Pill
            key={`said-${s.said.text}`}
            x={v.cx}
            y={v.pick(476, 430)}
            size={v.pick(20, 13.5)}
            text={s.said.text}
            mono={false}
            tone={s.said.ok ? "done" : "danger"}
          />
        ) : null}
      </>
    );
  },
);
