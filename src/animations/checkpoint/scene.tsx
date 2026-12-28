"use client";

// 위가 메모리, 아래가 디스크다. 디스크에는 페이지가 있고 그 아래에 로그가 한 줄로 놓인다.
// 주황은 메모리에만 있는 것, 초록은 디스크에 있고 필요한 것, 회색은 바뀌지 않았거나 이제 필요 없는 것이다 (DB-007).
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  CHANGES,
  describe,
  scenarios,
  type CheckpointState,
  type LogItem,
  type OneState,
  type RateState,
} from "./frames";
import { drawRecord, drawRedo, drawTapeFloors, tapeFloors } from "./tape-floors";

function drawOne(s: OneState, v: StageView, ko: boolean) {
  const L = tapeFloors(v);
  const changed = new Set(s.log.map((r) => r.page));
  const text = (r: LogItem) =>
    r.kind === "change"
      ? { label: `${r.page}=${r.value}`, sub: r.tx }
      : r.kind === "commit"
        ? { label: ko ? "확정" : "commit", sub: r.tx }
        : v.narrow
          ? ko
            ? { label: "체크", sub: "포인트" }
            : { label: "check", sub: "point" }
          : { label: ko ? "체크포인트" : "checkpoint" };
  const phase: { text: string; tone: Tone } = {
    before: { text: ko ? "아직 안 함" : "not started", tone: "idle" as Tone },
    running: { text: ko ? "하는 중" : "running", tone: "active" as Tone },
    finished: { text: ko ? "끝남" : "finished", tone: "done" as Tone },
  }[s.phase];
  const down = s.pages.findIndex((p) => p.name === s.wrote);
  /** 새 기록이 나오는 자리: 그 트랜잭션이 바꾼 메모리의 페이지. 체크포인트 기록은 '체크포인트' 글자 옆 */
  const origin = (r: LogItem) => {
    const page = s.log.find((x) => x.tx === r.tx && x.page)?.page;
    const i = s.pages.findIndex((p) => p.name === (r.page ?? page));
    return { x: r.kind === "checkpoint" || i < 0 ? L.side : L.pageX(i), y: L.at.memory };
  };
  return [
    drawTapeFloors(v, L, ko),
    <Say
      key="checkpoint"
      x={L.side}
      y={L.at.memory - v.pick(22, 15)}
      size={v.pick(19, 12)}
      text={ko ? "체크포인트" : "checkpoint"}
    />,
    <Pill
      key="phase"
      x={L.side}
      y={L.at.memory + v.pick(16, 12)}
      size={v.pick(18, 12)}
      text={phase.text}
      tone={phase.tone}
    />,
    s.pages.flatMap((p, i) => {
      const dirty = p.memory !== p.disk;
      return [
        <Block
          key={`memory-${p.name}`}
          x={L.pageX(i)}
          y={L.at.memory}
          {...L.page}
          depth={v.pick(11, 7)}
          size={v.pick(26, 18)}
          tone={dirty ? "focus" : "idle"}
          lift={s.look === p.name}
          label={p.memory}
          sub={p.name}
        />,
        <Block
          key={`disk-${p.name}`}
          x={L.pageX(i)}
          y={L.at.disk}
          {...L.page}
          depth={v.pick(11, 7)}
          size={v.pick(26, 18)}
          tone={changed.has(p.name) && !dirty ? "done" : "idle"}
          lift={s.wrote === p.name || s.look === p.name}
          label={p.disk}
          sub={p.name}
        />,
      ];
    }),
    down < 0 ? null : (
      <Wire
        key="down"
        from={{ x: L.pageX(down), y: L.at.memory + L.page.h / 2 + v.pick(6, 4) }}
        to={{ x: L.pageX(down), y: L.at.disk - L.page.h / 2 - v.pick(14, 9) }}
        tone="active"
        active
        arrow
      />
    ),
    s.log.map((r) =>
      drawRecord(v, L, r.id, text(r), {
        tone: r.id < s.redo ? "idle" : "done",
        lift: s.look !== null && r.page === s.look,
        mono: r.kind === "change",
        from: origin(r),
      }),
    ),
    drawRedo(v, L, ko, s.redo),
    s.noted === null ? null : (
      <Pointer
        key="noted"
        x={L.edge(s.noted)}
        y={L.tape - L.record.h / 2 - v.pick(12, 8)}
        side="above"
        size={v.pick(17, 12)}
        mono={!ko}
        tone="focus"
        label={ko ? "시작한 자리" : "started here"}
      />
    ),
  ];
}

function drawRate(s: RateState, v: StageView, ko: boolean) {
  const zone = { w: v.pick(880, 376), h: v.pick(220, 200) };
  const rowY = [v.pick(152, 122), v.pick(388, 338)];
  const box = { w: v.pick(58, 26), h: v.pick(58, 38) };
  const step = v.pick(68, 29);
  const x = (i: number) => v.cx + (i - (CHANGES.length - 1) / 2) * step;
  return s.rows.flatMap((r, row) => {
    const tape = rowY[row] - v.pick(6, 4);
    const low = rowY[row] + v.pick(72, 66);
    const left = s.changes.length - r.done;
    return [
      <Zone
        key={`row-${r.every}`}
        x={v.cx}
        y={rowY[row]}
        {...zone}
        size={v.pick(18, 13)}
        on={r.now}
        tone={r.now ? "active" : undefined}
        label={
          ko
            ? `체크포인트를 변경 ${r.every === 4 ? "넷" : "열둘"}마다`
            : `a checkpoint every ${r.every === 4 ? "four" : "twelve"} changes`
        }
      />,
      CHANGES.map((page, i) => (
        <Block
          key={`${r.every}-${i}`}
          x={x(i)}
          y={tape}
          {...box}
          depth={v.pick(8, 5)}
          size={v.pick(22, 14)}
          tone={i >= s.changes.length ? "ghost" : i < r.done ? "idle" : "done"}
          label={i >= s.changes.length ? undefined : page}
        />
      )),
      <Say
        key={`written-${r.every}`}
        x={v.pick(270, 200)}
        y={low - v.pick(0, 11)}
        size={v.pick(20, 13)}
        text={ko ? `내린 페이지 ${r.written}` : `pages written: ${r.written}`}
      />,
      <Say
        key={`left-${r.every}`}
        x={v.pick(690, 200)}
        y={low + v.pick(0, 11)}
        size={v.pick(20, 13)}
        tone={left ? "done" : undefined}
        text={ko ? `지금 꺼지면 다시 할 기록 ${left}` : `to redo after a crash now: ${left}`}
      />,
    ];
  });
}

export function CheckpointScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "로그의 어디부터 다시 하나" : "Where in the log to start again"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CheckpointState, v) => (s.kind === "one" ? drawOne(s, v, ko) : drawRate(s, v, ko))}
    </ScenePlayer>
  );
}
