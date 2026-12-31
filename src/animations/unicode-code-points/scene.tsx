"use client";

// 모든 글자에 번호 하나 (NET-025): 겹치던 세 글자의 번호, 한글의 번호를 셈하는 표, 같은 번호의 세 가지 바이트.
import { Fragment } from "react";
import { Block, Board, Say, Wire, scene, spread, type StageView } from "@/components/stage";
import { codePoint, hexOf } from "@/lib/bytes";
import {
  BASE,
  CODE,
  FORMS,
  LETTERS,
  ORDER,
  PARTS,
  SAME,
  cell,
  describe,
  reached,
  scenarios,
  type FormState,
  type NumberState,
  type SumState,
} from "./frames";

const TONES = ["violet", "teal", "focus"] as const;
const count = (n: number) => n.toLocaleString("en");

function drawNumber(s: NumberState, v: StageView, ko: boolean) {
  const y = v.pick(
    { table: 104, letter: 176, code: 304, text: 440 },
    { table: 74, letter: 130, code: 232, text: 366 },
  );
  const pitch = v.pick(250, 122);
  const letters = [...SAME.map((c) => c.letter), "한"];
  return (
    <>
      {SAME.map((c, i) => {
        const x = spread(v.cx, SAME.length, pitch, i);
        return (
          <Fragment key={c.letter}>
            <Wire
              key={`wire-${i}`}
              from={{ x, y: y.letter }}
              to={{ x, y: y.code }}
              arrow
              tone={TONES[i]}
              active={i < s.coded && !s.joined}
            />
            <Say key={`table-${i}`} x={x} y={y.table} text={c.table} size={v.pick(19, 13.5)} />
            <Block
              key={`letter-${i}`}
              x={x}
              y={y.letter}
              w={v.pick(110, 76)}
              h={v.pick(86, 60)}
              size={v.pick(42, 28)}
              mono={false}
              label={c.letter}
              tone={TONES[i]}
            />
            <Block
              key={`code-${i}`}
              x={x}
              y={y.code}
              w={v.pick(170, 108)}
              h={v.pick(66, 48)}
              size={v.pick(27, 18)}
              label={i < s.coded ? codePoint(c.letter) : "C7"}
              tone={i < s.coded ? TONES[i] : "danger"}
              lift={i < s.coded && !s.joined}
            />
          </Fragment>
        );
      })}
      {s.joined ? (
        <Block
          key="text"
          x={v.cx}
          y={y.text}
          w={v.pick(420, 250)}
          h={v.pick(84, 66)}
          size={v.pick(38, 25)}
          mono={false}
          label={letters.join(" ")}
          sub={ko ? "한 글에 함께" : "together in one text"}
          tone="done"
          lift
        />
      ) : null}
    </>
  );
}

function drawSum(s: SumState, v: StageView, ko: boolean) {
  const y = v.pick({ letter: 78, board: 266, code: 456 }, { letter: 54, board: 194, code: 372 });
  const names = ko ? ["첫소리", "가운뎃소리", "끝소리"] : ["first", "vowel", "final"];
  const total = reached(s, "order");
  return (
    <>
      <Block
        key="letter"
        x={v.cx}
        y={y.letter}
        w={v.pick(100, 66)}
        h={v.pick(76, 56)}
        size={v.pick(44, 29)}
        mono={false}
        label="한"
        tone="focus"
      />
      <Board
        key="sum"
        x={v.cx}
        y={y.board}
        size={v.pick(22, 14.5)}
        mono={false}
        slots={4}
        cols={[
          { label: ko ? "소리" : "sound", w: v.pick(230, 118) },
          { label: ko ? "차례" : "order", w: v.pick(120, 62) },
          { label: ko ? "딸린 글자" : "letters each", w: v.pick(170, 92) },
          { label: ko ? "곱하면" : "product", w: v.pick(150, 78) },
        ]}
        rows={[
          ...PARTS.map((p, i) => ({
            key: p.sound,
            cells: [
              `${p.sound} ${names[i]}`,
              reached(s, "numbers") ? String(p.no) : "",
              reached(s, "times") ? String(p.each) : "",
              reached(s, "times") ? count(p.no * p.each) : "",
            ],
          })),
          ...(total
            ? [
                {
                  key: "total",
                  cells: [ko ? "모두 더하면" : "total", "", "", count(ORDER)],
                  tone: "active" as const,
                  lift: s.at === "order",
                },
              ]
            : []),
        ]}
      />
      {s.at === "code" ? (
        <Block
          key="code"
          x={v.cx}
          y={y.code}
          w={v.pick(460, 300)}
          h={v.pick(80, 64)}
          size={v.pick(32, 22)}
          label={codePoint(String.fromCodePoint(CODE))}
          sub={`${hexOf(BASE, 4)} + ${count(ORDER)}`}
          tone="done"
          lift
        />
      ) : null}
    </>
  );
}

function drawForm(s: FormState, v: StageView, ko: boolean) {
  const cols = v.pick({ name: 220, cell: 280 }, { name: 88, cell: 138 });
  return (
    <Board
      key="forms"
      x={v.cx}
      y={v.cy}
      size={v.pick(25, 15)}
      slots={4}
      cols={[{ label: "", w: cols.name }, ...LETTERS.map((c) => ({ label: c, w: cols.cell }))]}
      rows={[
        {
          key: "code",
          cells: [ko ? "번호" : "number", ...LETTERS.map(codePoint)],
          tone: "focus" as const,
        },
        ...FORMS.slice(0, s.shown).map((f, i) => ({
          key: f.name,
          cells: [f.name, ...LETTERS.map((c) => cell(c, i))],
          tone: s.chosen
            ? i === 0
              ? ("done" as const)
              : undefined
            : i === s.shown - 1
              ? ("active" as const)
              : undefined,
          lift: s.chosen ? i === 0 : i === s.shown - 1,
        })),
      ]}
    />
  );
}

export default scene(
  { ko: "모든 글자에 번호 하나", en: "One number for every letter" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "number"
      ? drawNumber(s, v, ko)
      : s.kind === "sum"
        ? drawSum(s, v, ko)
        : drawForm(s, v, ko),
);
