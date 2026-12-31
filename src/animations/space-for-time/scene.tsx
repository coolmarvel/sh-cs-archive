"use client";

// 공간을 써서 시간을 줄이기 (DSA-011). 윗줄은 카드, 아랫줄의 열 칸은 따로 마련한 자리다. 보라는 견주는 카드, 주황은 방금 본 것,
// 파랑은 표시해 둔 숫자, 초록은 찾은 답이다. 맨 아래의 두 알약은 왼쪽이 걸음, 오른쪽이 더 쓴 자리다.
import { Block, Pill, Say, scene, spread, type StageView, type Tone } from "@/components/stage";
import { plural } from "@/lib/josa";
import {
  CARDS,
  SLOTS,
  input,
  marked,
  scenarios,
  type NoteState,
  type PairState,
  type SortState,
  type SpaceState,
} from "./frames";

interface Look {
  tone: Tone;
  lift?: boolean;
  dim?: boolean;
}

/** 카드 한 줄. order 는 자리마다 놓인 카드의 번호라, 차례가 바뀌면 카드가 움직인다 */
function rowOf(
  v: StageView,
  y: number,
  cards: readonly number[],
  order: readonly number[],
  look: (place: number) => Look,
) {
  const gap = Math.min(v.pick(108, 47), v.pick(880, 376) / cards.length);
  return order.map((card, place) => (
    <Block
      key={`card${card}`}
      x={spread(v.cx, cards.length, gap, place)}
      y={y}
      w={gap - v.pick(10, 5)}
      h={v.pick(86, 50)}
      size={v.pick(34, 21)}
      label={String(cards[card])}
      {...look(place)}
    />
  ));
}

/** 맨 아래: 걸음과 더 쓴 자리 */
const totals = (v: StageView, y: number, work: string, room: string, done: boolean) =>
  [work, room].map((text, i) => (
    <Pill
      key={i ? "room" : "work"}
      x={spread(v.cx, 2, v.pick(330, 178), i)}
      y={y}
      text={text}
      size={v.pick(23, 14.5)}
      tone={done ? "done" : i ? "teal" : "focus"}
    />
  ));

const still = (cards: readonly number[]) => cards.map((_, i) => i);

function drawPairs(s: PairState, v: StageView, ko: boolean) {
  const look = (i: number): Look => {
    if (s.same?.includes(i)) return { tone: "done", lift: true };
    if (i === s.at) return { tone: "violet" };
    if (i < s.at) return { tone: "idle", dim: true };
    return { tone: s.same ? "idle" : "focus", lift: !s.same };
  };
  return (
    <>
      {rowOf(v, v.pick(200, 178), s.cards, still(s.cards), look)}
      {totals(
        v,
        v.pick(348, 290),
        ko ? `견줌 ${s.count}` : `${s.count} comparisons`,
        ko ? "더 쓴 자리 0" : "0 extra cells",
        s.done,
      )}
    </>
  );
}

function drawNotes(s: NoteState, v: StageView, ko: boolean) {
  const have = marked(s.cards, s.seen);
  const now = s.seen > 0 ? s.cards[s.seen - 1] : null;
  const look = (i: number): Look => {
    if (s.same !== null && i < s.seen && s.cards[i] === s.same) return { tone: "done", lift: true };
    if (i === s.seen - 1) return { tone: "focus", lift: true };
    return { tone: "idle", dim: i < s.seen };
  };
  const pitch = v.pick(78, 37.6);
  const y = v.pick(306, 258);
  return (
    <>
      {rowOf(v, v.pick(142, 122), s.cards, still(s.cards), look)}
      {Array.from({ length: SLOTS }, (_, number) => {
        const x = spread(v.cx, SLOTS, pitch, number);
        const fresh = number === now;
        const tone: Tone = !have.has(number)
          ? "ghost"
          : number === s.same
            ? "done"
            : fresh
              ? "focus"
              : "active";
        return [
          <Block
            key={`slot${number}`}
            x={x}
            y={y}
            w={pitch - v.pick(8, 4)}
            h={v.pick(58, 38)}
            size={v.pick(22, 14)}
            mono={false}
            label={have.has(number) ? (ko ? "봄" : "yes") : ""}
            tone={tone}
            lift={fresh && s.same === null}
          />,
          <Say
            key={`slot-name${number}`}
            x={x}
            y={y + v.pick(48, 32)}
            text={String(number)}
            size={v.pick(20, 13)}
            mono
          />,
        ];
      })}
      {totals(
        v,
        v.pick(436, 356),
        ko ? `본 카드 ${s.seen}` : plural(s.seen, "look"),
        ko ? `더 쓴 자리 ${SLOTS}` : `${SLOTS} extra cells`,
        s.done,
      )}
    </>
  );
}

function drawSorted(s: SortState, v: StageView, ko: boolean) {
  const look = (place: number): Look => {
    const [a, b] = [s.count - 1, s.count];
    if (s.count > 0 && (place === a || place === b))
      return { tone: s.same ? "done" : "focus", lift: true };
    return { tone: "idle", dim: s.count > 0 && place < a };
  };
  return (
    <>
      {rowOf(v, v.pick(200, 178), CARDS, s.order, look)}
      {totals(
        v,
        v.pick(348, 290),
        ko ? `이웃 견줌 ${s.count}` : plural(s.count, "neighbor check"),
        ko ? "더 쓴 자리 0" : "0 extra cells",
        s.done,
      )}
    </>
  );
}

const draw = (s: SpaceState, v: StageView, ko: boolean) =>
  s.kind === "pairs"
    ? drawPairs(s, v, ko)
    : s.kind === "notes"
      ? drawNotes(s, v, ko)
      : drawSorted(s, v, ko);

export default scene(
  {
    ko: "같은 숫자 찾기: 걸음과 더 쓴 자리",
    en: "Finding a repeated number: steps and extra cells",
  },
  { scenarios, input },
  draw,
);
