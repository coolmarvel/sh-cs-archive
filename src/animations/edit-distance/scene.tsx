"use client";

// 편집 거리 (DSA-008). 주황이 방금 적은 칸과 넣은 글자, 파랑이 셈하려고 본 칸, 초록이 그대로 맞는 글자, 빨강이 다르거나 지운 글자, 보라가 지나온 칸이다.
import { Block, Pill, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { tableActors, tablePlace } from "../bottom-up-table/table-actors";
import { FROM, TO, type Op } from "./edit";
import { TABLE, describe, scenarios, type EditState, type Spot } from "./frames";

type Of<V extends EditState["view"]> = Extract<EditState, { view: V }>;

function line(s: Of<"line">, v: StageView, ko: boolean) {
  const step = v.pick(140, 72);
  const w = v.pick(112, 58);
  const h = v.pick(100, 72);
  const gap = v.pick(176, 142);
  const top = v.cy - gap / 2 - v.pick(24, 20);
  const low = top + gap;
  const shifted = s.align === "shifted";
  // 다섯 자리 가운데 위의 글은 0번부터, 아래의 글은 1번부터 놓으면 한 자리 당긴 모습이다
  const x = (i: number, row: "from" | "to") =>
    spread(v.cx, 5, step, i + (shifted ? (row === "from" ? 0 : 1) : 0.5));
  const pairs = shifted
    ? [1, 2, 3].map((i) => [i, i - 1] as const)
    : [0, 1, 2, 3].map((i) => [i, i] as const);
  const same = (i: number, j: number) => FROM[i] === TO[j];
  const fromTone = (i: number): Tone => {
    if (!s.judged) return "idle";
    if (shifted) return i === 0 ? "danger" : "done";
    return same(i, i) ? "done" : "danger";
  };
  const toTone = (j: number): Tone => {
    if (!s.judged) return "idle";
    if (shifted) return j === 3 ? (s.inserted ? "focus" : "ghost") : "done";
    return same(j, j) ? "done" : "danger";
  };
  const said = !s.judged
    ? ko
      ? "위: 지금 글, 아래: 만들 글"
      : "above: what we have, below: what we want"
    : !shifted
      ? ko
        ? "바꾸기 네 번"
        : "four replacements"
      : s.inserted
        ? ko
          ? "지우기 한 번 + 넣기 한 번 = 2"
          : "one deletion + one insertion = 2"
        : ko
          ? "지우기 한 번"
          : "one deletion";
  return (
    <>
      {s.judged
        ? pairs.map(([i, j]) => (
            <Wire
              key={`p${j}`}
              from={{ x: x(i, "from"), y: top + h / 2 }}
              to={{ x: x(j, "to"), y: low - h / 2 }}
              tone={same(i, j) ? "done" : "danger"}
              active
            />
          ))
        : null}
      {[...FROM].map((letter, i) => (
        <Block
          key={`f${i}`}
          x={x(i, "from")}
          y={top}
          w={w}
          h={h}
          depth={v.pick(9, 5)}
          size={v.pick(38, 25)}
          label={letter}
          sub={shifted && i === 0 ? (ko ? "지움" : "deleted") : undefined}
          tone={fromTone(i)}
        />
      ))}
      {[...TO].map((letter, j) => (
        <Block
          key={`t${j}`}
          x={x(j, "to")}
          y={low}
          w={w}
          h={h}
          depth={v.pick(9, 5)}
          size={v.pick(38, 25)}
          label={letter}
          sub={s.inserted && j === 3 ? (ko ? "넣음" : "inserted") : undefined}
          tone={toTone(j)}
          lift={s.inserted && j === 3}
        />
      ))}
      <Pill
        key="say"
        x={v.cx}
        y={low + h / 2 + v.pick(54, 42)}
        size={v.pick(20, 14)}
        text={said}
        tone={!s.judged ? "idle" : shifted ? "focus" : "danger"}
      />
    </>
  );
}

const has = (list: readonly Spot[], r: number, c: number) =>
  list.some((p) => p[0] === r && p[1] === c);

/** 표의 자리와 크기 */
const lookOf = (v: StageView) => ({
  x: v.cx + v.pick(34, 26),
  y: v.cy - v.pick(12, 10),
  rows: FROM.length + 1,
  cols: TO.length + 1,
  dx: v.pick(122, 63),
  dy: v.pick(66, 58),
  w: v.pick(106, 56),
  h: v.pick(56, 47),
});

function cells(
  v: StageView,
  ko: boolean,
  tone: (r: number, c: number) => Tone,
  text: (r: number, c: number) => string,
  head: readonly Spot[],
) {
  const name = (s: string) => s || (ko ? "빈 글" : "empty");
  return tableActors(v, {
    ...lookOf(v),
    size: v.pick(24, 18),
    colHead: (c) => name(TO.slice(0, c)),
    rowHead: (r) => name(FROM.slice(0, r)),
    headTone: (kind, i) =>
      head.some(([r, c]) => (kind === "row" ? r === i : c === i)) ? "focus" : undefined,
    cell: (r, c) => ({
      text: text(r, c),
      tone: tone(r, c),
      dim: tone(r, c) === "idle",
    }),
  });
}

function table(s: Of<"table">, v: StageView, ko: boolean) {
  const at = tablePlace(lookOf(v));
  const last = (r: number, c: number) => r === FROM.length && c === TO.length;
  const filled = (r: number, c: number) =>
    r === 0 ||
    c === 0 ||
    s.filled === "all" ||
    (s.filled === "rest" && !last(r, c)) ||
    (typeof s.filled !== "string" && has(s.filled, r, c));
  const tone = (r: number, c: number): Tone =>
    !filled(r, c) ? "ghost" : has(s.wrote, r, c) ? "focus" : has(s.read, r, c) ? "active" : "done";
  const read = s.read.map(([r, c]) => TABLE[r][c]);
  const [wr, wc] = s.wrote[0];
  const said =
    read.length > 1
      ? ko
        ? `${read.join(", ")} 가운데 ${Math.min(...read)} + 1 = ${TABLE[wr][wc]}`
        : `least of ${read.join(", ")}: ${Math.min(...read)} + 1 = ${TABLE[wr][wc]}`
      : read.length
        ? ko
          ? `끝 글자가 같으면 왼쪽 위 그대로 ${read[0]}`
          : `same last letter: copy the ${read[0]}`
        : s.filled === "rest"
          ? ko
            ? "같은 글자끼리 만나는 곳"
            : "where equal letters meet"
          : ko
            ? "왼쪽 글을 위쪽 글로"
            : "from the left text to the one above";
  return (
    <>
      {cells(v, ko, tone, (r, c) => (filled(r, c) ? String(TABLE[r][c]) : "?"), s.wrote)}
      <Pill
        key="say"
        x={v.cx}
        y={at(FROM.length, 0).y + v.pick(70, 56)}
        size={v.pick(19, 13)}
        text={said}
        tone={s.wrote.length < 3 ? "focus" : "idle"}
      />
    </>
  );
}

const WORD: Readonly<Record<Op, { ko: string; en: string }>> = {
  keep: { ko: "그대로", en: "kept" },
  swap: { ko: "바꿈", en: "replaced" },
  delete: { ko: "지움", en: "deleted" },
  insert: { ko: "넣음", en: "inserted" },
};
const TONE: Readonly<Record<Op, Tone>> = {
  keep: "done",
  swap: "focus",
  delete: "danger",
  insert: "focus",
};

function trace(s: Of<"trace">, v: StageView, ko: boolean) {
  const at = tablePlace(lookOf(v));
  const slots = 5;
  const tone = (r: number, c: number): Tone =>
    s.at[0] === r && s.at[1] === c ? "focus" : has(s.been, r, c) ? "violet" : "idle";
  return (
    <>
      {cells(v, ko, tone, (r, c) => String(TABLE[r][c]), [s.at])}
      {Array.from({ length: slots }, (_, i) => {
        // 뒤에서부터 알아내므로 오른쪽 자리부터 찬다
        const me = s.found[i - (slots - s.found.length)];
        return (
          <Block
            key={`o${i}`}
            x={spread(v.cx, slots, v.pick(140, 74), i)}
            y={at(FROM.length, 0).y + v.pick(74, 62)}
            w={v.pick(124, 69)}
            h={v.pick(48, 44)}
            depth={v.pick(6, 4)}
            size={v.pick(19, 13)}
            mono={false}
            label={me ? `${me.letter} ${WORD[me.op][ko ? "ko" : "en"]}` : "?"}
            tone={me ? TONE[me.op] : "ghost"}
          />
        );
      })}
    </>
  );
}

export function EditDistanceScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "FLAW 를 LAWN 으로 고치기" : "Turning FLAW into LAWN"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "line" ? line(s, v, ko) : s.view === "table" ? table(s, v, ko) : trace(s, v, ko)
      }
    </ScenePlayer>
  );
}
