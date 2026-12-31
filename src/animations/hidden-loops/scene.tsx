"use client";

// 한 줄 속에 숨은 반복 (DSA-011). 글자 하나가 칸 하나다. 주황은 처음 옮기거나 처음 세는 칸, 파랑은 이미 했는데 또 하는 칸,
// 초록은 다 만든 글이다. 오른쪽의 수는 그 줄에서 옮기거나 센 칸의 수다.
import { Block, Pill, Say, scene, type StageView, type Tone } from "@/components/stage";
import {
  PIECES,
  WORD,
  input,
  lengthAt,
  scenarios,
  total,
  type AskState,
  type HiddenState,
  type JoinState,
  type OnceState,
} from "./frames";

interface Mark {
  label?: string;
  tone: Tone;
  dim?: boolean;
}
interface LineProps {
  id: string;
  /** 첫 칸의 왼쪽 끝과 줄의 가운데 높이 */
  left: number;
  y: number;
  /** 칸의 폭(틈까지)과 높이 */
  pitch: number;
  h: number;
  gap: number;
  size: number;
  cells: readonly Mark[];
}

/** 글자 한 줄 */
function Line({ id, left, y, pitch, h, gap, size, cells }: LineProps) {
  return cells.map((cell, i) => (
    <Block
      key={`${id}-${i}`}
      x={left + (i + 0.5) * pitch}
      y={y}
      w={pitch - gap}
      h={h}
      size={size}
      label=""
      {...cell}
    />
  ));
}

const count = (s: HiddenState, v: StageView, ko: boolean, y: number, done: boolean) => {
  const n = total(s);
  const text =
    s.kind === "ask"
      ? ko
        ? `센 칸 ${n}`
        : `cells counted ${n}`
      : ko
        ? `옮긴 글자 ${n}`
        : `letters moved ${n}`;
  return (
    <Pill
      key="count"
      x={v.cx}
      y={y}
      text={text}
      size={v.pick(24, 16)}
      tone={done ? "done" : "focus"}
    />
  );
};

function drawJoin(s: JoinState, v: StageView, ko: boolean) {
  const letters = lengthAt(s.count);
  const pitch = Math.min(v.pick(48, 26), v.pick(690, 306) / letters);
  const step = Math.min(v.pick(62, 48), v.pick(376, 312) / s.count);
  const h = Math.min(v.pick(46, 32), step - v.pick(8, 6));
  const names = v.pick(72, 36);
  const left = v.cx - (letters * pitch + names + v.pick(52, 28)) / 2 + names;
  // 조각 수에 따라 높이가 달라지니 센 글자까지 묶어 가운데에 놓는다
  const below = v.pick(70, 54);
  const top = v.cy - ((s.count - 1) * step + below) / 2;
  const size = v.pick(20, 12.5);
  return (
    <>
      {Array.from({ length: s.count }, (_, i) => {
        const open = i < s.joined;
        const y = top + i * step;
        const final = s.done && i === s.count - 1;
        const cells = Array.from({ length: lengthAt(i + 1) }, (__, k): Mark => {
          if (!open) return { tone: "ghost" };
          const fresh = k >= lengthAt(i);
          return {
            label: PIECES[Math.floor(k / 2)][k % 2],
            tone: final ? "done" : fresh ? "focus" : "active",
          };
        });
        return [
          <Say
            key={`name${i}`}
            x={left - v.pick(16, 8)}
            y={y}
            text={`+ ${PIECES[i]}`}
            size={size}
            anchor="end"
            mono
            dim={!open}
          />,
          <Line
            key={`line${i}`}
            id={`line${i}`}
            left={left}
            y={y}
            pitch={pitch}
            h={h}
            gap={v.pick(3, 2)}
            size={Math.min(v.pick(22, 15), pitch * 0.62)}
            cells={cells}
          />,
          open ? (
            <Say
              key={`moved${i}`}
              x={left + lengthAt(i + 1) * pitch + v.pick(14, 7)}
              y={y}
              text={String(lengthAt(i + 1))}
              size={size}
              anchor="start"
              mono
            />
          ) : null,
        ];
      })}
      {count(s, v, ko, top + (s.count - 1) * step + below, s.done)}
    </>
  );
}

function drawOnce(s: OnceState, v: StageView, ko: boolean) {
  const letters = lengthAt(s.count);
  const pitch = v.pick(62, 34);
  const gap = v.pick(4, 2.5);
  const h = v.pick(66, 42);
  const size = v.pick(28, 18);
  const apart = v.pick(34, 8);
  const width = letters * pitch + (s.count - 1) * apart;
  return (
    <>
      {Array.from({ length: s.count }, (_, i) => (
        <Line
          key={`piece${i}`}
          id={`piece${i}`}
          left={v.cx - width / 2 + i * (pitch * 2 + apart)}
          y={v.pick(138, 118)}
          pitch={pitch}
          h={h}
          gap={gap}
          size={size}
          cells={[...PIECES[i]].map((label) => ({ label, tone: "idle", dim: i < s.moved }))}
        />
      ))}
      {s.room ? (
        <Line
          key="room"
          id="room"
          left={v.cx - (letters * pitch) / 2}
          y={v.pick(284, 236)}
          pitch={pitch}
          h={h}
          gap={gap}
          size={size}
          cells={Array.from({ length: letters }, (_, k): Mark => {
            const piece = Math.floor(k / 2);
            if (piece >= s.moved) return { tone: "ghost" };
            return { label: PIECES[piece][k % 2], tone: s.done ? "done" : "focus" };
          })}
        />
      ) : null}
      {count(s, v, ko, v.pick(416, 348), s.done)}
    </>
  );
}

function drawAsk(s: AskState, v: StageView, ko: boolean) {
  const pitch = v.pick(62, 44);
  const step = v.pick(58, 44);
  const names = v.pick(120, 66);
  const left = v.cx - (WORD.length * pitch + names + v.pick(40, 22)) / 2 + names;
  const top = v.pick(88, 74);
  const size = v.pick(20, 13);
  return (
    <>
      {WORD.map((_, i) => {
        const open = i < s.asks;
        const y = top + i * step;
        return [
          <Say
            key={`ask${i}`}
            x={left - v.pick(16, 9)}
            y={y}
            text={ko ? `물음 ${i + 1}` : `ask ${i + 1}`}
            size={size}
            anchor="end"
            dim={!open}
          />,
          <Line
            key={`cells${i}`}
            id={`cells${i}`}
            left={left}
            y={y}
            pitch={pitch}
            h={v.pick(48, 36)}
            gap={v.pick(4, 3)}
            size={v.pick(24, 16)}
            cells={WORD.map((label): Mark => {
              if (!open) return { tone: "ghost" };
              return { label, tone: s.once ? "done" : i === 0 ? "focus" : "active" };
            })}
          />,
          open ? (
            <Say
              key={`counted${i}`}
              x={left + WORD.length * pitch + v.pick(14, 8)}
              y={y}
              text={String(WORD.length)}
              size={size}
              anchor="start"
              mono
            />
          ) : null,
        ];
      })}
      {count(s, v, ko, v.pick(462, 372), s.once)}
    </>
  );
}

const draw = (s: HiddenState, v: StageView, ko: boolean) =>
  s.kind === "join"
    ? drawJoin(s, v, ko)
    : s.kind === "once"
      ? drawOnce(s, v, ko)
      : drawAsk(s, v, ko);

export default scene(
  { ko: "한 줄 속에서 도는 반복", en: "Loops that run inside a single line" },
  { scenarios, input },
  draw,
);
