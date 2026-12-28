"use client";

// 돌아갈 곳은 쌓인 부름이 기억한다 (DSA-002). 파랑이 지금 도는 부름, 보라가 아래에서 기다리는 부름, 초록이 끝난 곳이다.
import {
  Block,
  Cross,
  Gauge,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Shelf,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { mapPlace } from "../graph-dots-and-lines/graph-actors";
import { mapActors } from "../dfs-one-way-down/path-actors";
import { queueActors, slotAt } from "../bfs-ring-by-ring/queue-actors";
import { NOTE, describe, scenarios, usedKb, type CallState } from "./frames";

const SLOTS = 6;

/** 쌓인 부름. 줄과 같은 모양이고 오른쪽이 맨 위다 */
function stackRow(s: CallState, v: StageView, ko: boolean, y: number, slots: number) {
  const w = v.pick(82, 50);
  const h = v.pick(58, 46);
  const row = {
    x: v.cx,
    y,
    slots,
    step: w + v.pick(20, 12),
    w,
    h,
    title: ko ? "쌓인 부름: 오른쪽이 맨 위" : "stacked calls: top on the right",
  };
  return {
    row,
    actors: queueActors(
      v,
      row,
      s.stack.map((id, i) => ({
        key: `call${id}`,
        id,
        tone: i === s.stack.length - 1 ? "active" : "violet",
        lift: i === s.stack.length - 1,
      })),
    ),
  };
}

function drawCalls(s: CallState, v: StageView, ko: boolean) {
  const h = v.pick(58, 46);
  const col = v.pick(210, 104);
  const row = v.pick(108, 98);
  const gap = v.pick(74, 62);
  const total = 2 * row + 2 * h + gap;
  const cy = (v.h - total) / 2 + h / 2 + row;
  const look = { cx: v.cx, cy, col, row, w: v.pick(72, 50), h };
  const place = mapPlace(look.cx, look.cy, look.col, look.row);
  const { actors } = stackRow(s, v, ko, cy + row + h + gap, SLOTS);
  return (
    <>
      {mapActors(v, { path: s.stack, left: s.left }, look)}
      {actors}
      <Say
        key="here"
        x={place("G").x}
        y={place("D").y}
        size={v.pick(18, 13)}
        text={ko ? `깊이 ${s.stack.length}` : `depth ${s.stack.length}`}
        tone={s.stack.length ? "active" : "done"}
      />
    </>
  );
}

function drawNote(s: CallState, v: StageView, ko: boolean) {
  const w = v.pick(104, 72);
  const h = v.pick(74, 58);
  const step = w + v.pick(30, 20);
  const top = v.cy - v.pick(104, 96);
  const low = v.cy + v.pick(136, 128);
  const x = (i: number) => spread(v.cx, NOTE.length, step, i);
  const { row, actors } = stackRow(s, v, ko, low, 3);
  const b = s.stack.indexOf("B");
  return (
    <>
      <Say
        key="title"
        x={v.cx}
        y={top - h / 2 - v.pick(40, 32)}
        size={v.pick(20, 14)}
        text={ko ? "B 의 부름이 보는 이웃" : "the neighbors that the call for B looks at"}
        dim
      />
      <Shelf key="noteShelf" x={v.cx} y={top + h / 2 + v.pick(11, 9)} w={NOTE.length * step} />
      {NOTE.map((id, i) => (
        <Block
          key={`n${id}`}
          x={x(i)}
          y={top}
          w={w}
          h={h}
          depth={v.pick(9, 6)}
          size={v.pick(28, 20)}
          label={id}
          tone={
            s.stack[s.stack.length - 1] === id && i === s.seen - 1
              ? "active"
              : i < s.seen
                ? "done"
                : "idle"
          }
        />
      ))}
      {s.seen < NOTE.length ? (
        <Pointer
          key="next"
          x={x(s.seen)}
          y={top + h / 2 + v.pick(26, 21)}
          label={ko ? "다음" : "next"}
          tone="focus"
          size={v.pick(18, 13)}
          mono={false}
        />
      ) : null}
      {actors}
      <Say
        key="mark"
        x={slotAt(row, b)}
        y={low + row.h / 2 + v.pick(40, 32)}
        size={v.pick(17, 12)}
        text={s.stack.length > 2 ? (ko ? "멈춰 있다" : "paused") : ko ? "도는 중" : "running"}
        tone={s.stack.length > 2 ? "violet" : "active"}
      />
    </>
  );
}

function drawDeep(s: CallState, v: StageView, ko: boolean) {
  const used = usedKb(s.calls);
  const over = used > s.capKb;
  const w = v.pick(680, 344);
  const h = v.pick(60, 48);
  const y = v.cy + v.pick(26, 22);
  const n = (x: number) => x.toLocaleString("en-US");
  return (
    <>
      <Say
        key="head"
        x={v.cx}
        y={y - v.pick(196, 168)}
        size={v.pick(20, 14)}
        text={ko ? "쌓인 부름의 수" : "stacked calls"}
        dim
      />
      <Block
        key="calls"
        x={v.cx}
        y={y - v.pick(134, 118)}
        w={v.pick(210, 146)}
        h={v.pick(72, 56)}
        depth={v.pick(9, 6)}
        size={v.pick(30, 21)}
        label={n(s.calls)}
        tone={over ? "danger" : "active"}
      />
      <Gauge
        key="room"
        x={v.cx}
        y={y}
        w={w}
        h={h}
        value={used / s.capKb}
        tone={over ? "danger" : used / s.capKb > 0.9 ? "focus" : "done"}
        label={ko ? `쓸 수 있는 자리 ${n(s.capKb)}KB` : `room for ${n(s.capKb)} KB`}
        size={v.pick(20, 14)}
      />
      <Pill
        key="used"
        x={v.cx}
        y={y + v.pick(84, 70)}
        size={v.pick(21, 14)}
        text={
          over
            ? ko
              ? `${n(used)}KB 가 필요: 넘침`
              : `needs ${n(used)} KB: overflow`
            : ko
              ? `쓴 자리 ${n(used)}KB`
              : `${n(used)} KB used`
        }
        tone={over ? "danger" : "idle"}
      />
      {over ? <Cross key="stop" x={v.cx} y={y} r={v.pick(24, 18)} /> : null}
    </>
  );
}

export function DfsCallStackScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "쌓이고 빠지는 부름" : "Calls piling up and going away"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "calls"
          ? drawCalls(s, v, ko)
          : s.view === "note"
            ? drawNote(s, v, ko)
            : drawDeep(s, v, ko)
      }
    </ScenePlayer>
  );
}
