"use client";

// 윈도우의 파일에 붙은 명단 (OS-024). 첫 장면은 줄마다 누구, 허락과 거부, 무엇의 세 칸이다. 주황은 읽는 칸, 파랑은 여는 사람에게 걸리는 줄.
// 둘째 장면은 명단의 번호, 계정 목록, 화면이다. 셋째 장면은 글자마다 든 권한의 표다.
import { Block, Pill, Say, Wire, Zone, scene, type StageView } from "@/components/stage";
import {
  BUNDLE,
  LETTERS,
  RIGHTS,
  answer,
  applies,
  describe,
  nameOf,
  scenarios,
  type BundleState,
  type ListState,
  type NumberState,
  type Right,
} from "./frames";

type Words = (ko: string, en: string) => string;
const rightNames = (say: Words): Record<Right, string> => ({
  read: say("읽기", "read"),
  run: say("실행", "run"),
  write: say("쓰기", "write"),
  remove: say("지우기", "delete"),
  own: say("명단 고치기", "edit list"),
});

function list(s: ListState, v: StageView, say: Words) {
  const zone = { y: v.pick(268, 214), w: v.pick(760, 376), h: v.pick(296, 236) };
  const cols = v.pick(
    [
      { x: 266, w: 260 },
      { x: 498, w: 180 },
      { x: 712, w: 224 },
    ],
    [
      { x: 82, w: 116 },
      { x: 194, w: 96 },
      { x: 312, w: 128 },
    ],
  );
  const heads = [say("누구", "who"), say("허락과 거부", "allow or deny"), say("무엇", "what")];
  const top = zone.y - zone.h / 2 + v.pick(62, 54);
  const row = (i: number) => top + v.pick(52, 44) + i * v.pick(66, 52);
  const { visitor } = s;
  const yes = visitor ? answer(s.lines, visitor) : false;
  return (
    <>
      <Zone key="list" x={v.cx} {...zone} label={say("note.txt 의 명단", "the list of note.txt")} />
      {heads.map((head, c) => (
        <Say
          key={`head-${c}`}
          x={cols[c].x}
          y={top}
          text={head}
          size={v.pick(17, 12.5)}
          tone={s.part === c ? "focus" : undefined}
          dim={s.part !== c}
        />
      ))}
      {s.lines.flatMap((line, i) => {
        const mine = visitor !== null && applies(line, visitor);
        const cells = [line.who, line.deny ? say("거부", "deny") : say("허락", "allow"), line.what];
        return cells.map((cell, c) => (
          <Block
            key={`cell-${line.who}-${c}`}
            {...cols[c]}
            y={row(i)}
            h={v.pick(54, 42)}
            size={v.pick(20, 13.5)}
            mono={c !== 1}
            label={cell}
            tone={s.part === c ? "focus" : mine ? "active" : "idle"}
            dim={visitor !== null && !mine}
            lift={mine}
          />
        ));
      })}
      {visitor ? (
        <>
          <Block
            key={`ask-${visitor.name}-${visitor.wants}`}
            x={v.cx}
            y={v.pick(66, 48)}
            w={v.pick(360, 250)}
            h={v.pick(56, 42)}
            size={v.pick(21, 14)}
            mono={false}
            label={`${visitor.name}: ${rightNames(say)[visitor.wants]}`}
            tone="dark"
          />
          <Pill
            key={`answer-${visitor.name}-${visitor.wants}`}
            x={v.cx}
            y={v.pick(468, 382)}
            size={v.pick(20, 13.5)}
            mono={false}
            text={yes ? say("된다", "allowed") : say("거절", "refused")}
            tone={yes ? "done" : "danger"}
          />
        </>
      ) : null}
    </>
  );
}

function numbers(s: NumberState, v: StageView, say: Words) {
  const x = v.pick({ disk: 180, table: 490, seen: 790 }, { disk: 72, table: 201, seen: 330 });
  const w = v.pick({ disk: 270, table: 250, seen: 270 }, { disk: 120, table: 110, seen: 120 });
  const y = v.pick(258, 214);
  const zone = { y, h: v.pick(250, 214), size: v.pick(18, 12.5) };
  const inner = v.pick(36, 14);
  const low = y + v.pick(16, 12);
  const h = v.pick(60, 48);
  const line = (i: number) => low - v.pick(37, 30) + i * v.pick(74, 60);
  const place = s.accounts.findIndex(({ rid }) => rid === s.written);
  const name = nameOf(s.accounts, s.written);
  const found = place >= 0;
  const gap = v.pick(4, 2);
  const half = (w.table - inner) / 2 + gap;
  const out = { x: x.disk + (w.disk - inner) / 2 + gap, y: low };
  const into = { x: x.seen - (w.seen - inner) / 2 - gap, y: low };
  const opener = s.opener === null ? null : nameOf(s.accounts, s.opener);
  return (
    <>
      <Zone
        key="disk"
        x={x.disk}
        w={w.disk}
        {...zone}
        label={say("디스크의 명단", "list on disk")}
      />
      <Zone key="table" x={x.table} w={w.table} {...zone} label={say("계정 목록", "accounts")} />
      <Zone key="seen" x={x.seen} w={w.seen} {...zone} label={say("화면", "on screen")} />
      {s.shown ? (
        <>
          {found ? (
            <Wire
              key="find"
              from={out}
              to={{ x: x.table - half, y: line(place) }}
              free
              arrow
              active
              tone="focus"
            />
          ) : null}
          <Wire
            key={`print-${found}`}
            from={found ? { x: x.table + half, y: line(place) } : out}
            to={into}
            free
            arrow
            active
            broken={!found}
            tone={found ? "done" : "danger"}
          />
        </>
      ) : null}
      <Block
        key="written"
        x={x.disk}
        y={low}
        w={w.disk - inner}
        h={h}
        size={v.pick(21, 13.5)}
        label={`...-${s.written}`}
        sub="(R)"
        tone="focus"
      />
      {s.accounts.map(({ rid, name: who }, i) => (
        <Block
          key={`account-${rid}`}
          x={x.table}
          y={line(i)}
          w={w.table - inner}
          h={v.pick(54, 42)}
          size={v.pick(20, 13)}
          label={`${rid} ${who}`}
          tone={s.fresh === rid ? "violet" : rid === s.written ? "focus" : "idle"}
          lift={s.fresh === rid || s.opener === rid}
        />
      ))}
      {s.shown ? (
        <Block
          key={`seen-${name}`}
          x={x.seen}
          y={low}
          w={w.seen - inner}
          h={h}
          size={v.pick(21, 13.5)}
          label={name ? `PC\\${name}` : `...-${s.written}`}
          sub="(R)"
          tone={name ? "done" : "danger"}
        />
      ) : (
        <Block key="blank" x={x.seen} y={low} w={w.seen - inner} h={h} tone="ghost" />
      )}
      {opener ? (
        <Pill
          key="opener"
          x={v.cx}
          y={v.pick(450, 370)}
          size={v.pick(20, 13.5)}
          mono={false}
          text={say(`새 ${opener} (${s.opener}): 거절`, `the new ${opener} (${s.opener}): refused`)}
          tone="danger"
        />
      ) : null}
    </>
  );
}

function bundles(s: BundleState, v: StageView, say: Words) {
  const names = rightNames(say);
  const left = v.pick({ x: 170, w: 200 }, { x: 65, w: 106 });
  const col = (c: number) => v.pick(340, 148) + c * v.pick(124, 54);
  const row = (i: number) => v.pick(162, 146) + i * v.pick(72, 54);
  const cell = { w: v.pick(108, 48), h: v.pick(58, 44) };
  return (
    <>
      {LETTERS.map((letter, c) => (
        <Block
          key={`letter-${letter}`}
          x={col(c)}
          y={v.pick(90, 92)}
          {...cell}
          size={v.pick(23, 15)}
          label={letter}
          tone={s.letters.includes(letter) ? "focus" : "dark"}
          lift={s.letters.at(-1) === letter}
        />
      ))}
      {RIGHTS.flatMap((right, i) => [
        <Block
          key={`right-${right}`}
          {...left}
          y={row(i)}
          h={cell.h}
          size={v.pick(19, 13)}
          mono={false}
          label={names[right]}
          tone="dark"
        />,
        ...LETTERS.map((letter, c) => {
          const has = s.letters.includes(letter) && BUNDLE[letter].includes(right);
          return (
            <Block
              key={`has-${letter}-${right}`}
              x={col(c)}
              y={row(i)}
              {...cell}
              size={v.pick(17, 12.5)}
              mono={false}
              label={has ? say("있음", "yes") : undefined}
              tone={has ? "active" : "ghost"}
            />
          );
        }),
      ])}
    </>
  );
}

export default scene(
  { ko: "파일에 붙은 명단과 그 줄을 읽는 법", en: "The list on a file and how to read its lines" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "list") return list(s, v, say);
    return s.view === "number" ? numbers(s, v, say) : bundles(s, v, say);
  },
);
