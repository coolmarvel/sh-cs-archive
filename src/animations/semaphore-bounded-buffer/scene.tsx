"use client";

// 세마포어로 만든 유한 버퍼 (레슨 semaphore-bounded-buffer).
// 넓은 무대: 위 줄(P 카드, 버퍼 buf 구역, C 카드), 가운데 줄(세마포어 empty, mutex, full 카드), 아래 줄(불변식 또는 교착 알약).
// 좁은 무대: P 와 C 나란히 -> 버퍼 구역 -> 세마포어 셋 나란히 -> 아래 알약.
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Shelf,
  Zone,
  cardHeight,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type SemBufState, type SemName, type Status } from "./frames";

const SEMS: readonly SemName[] = ["empty", "mutex", "full"];

function statusText(st: Status, holds: boolean, ko: boolean): string {
  const base =
    st === "sleep"
      ? ko
        ? "잠듦"
        : "asleep"
      : st === "run"
        ? ko
          ? "실행"
          : "running"
        : ko
          ? "대기"
          : "ready";
  return holds ? `${base} (mutex)` : base;
}

function cardTone(st: Status, active: boolean, deadlock: boolean): Tone {
  if (deadlock && st === "sleep") return "danger";
  if (st === "sleep") return "danger";
  if (active) return "active";
  return "idle";
}

function actors(s: SemBufState, v: StageView, ko: boolean) {
  const size = v.pick(16, 12);
  const semSize = v.pick(16, 12);
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const threadW = v.pick(228, 182);
  const threadH = cardHeight(2, size, true);
  const bufW = v.pick(260, 376);
  const bufH = v.pick(132, 86);
  const semW = v.pick(220, 120);
  const semH = cardHeight(2, semSize, true);

  let pPos: { x: number; y: number };
  let cPos: { x: number; y: number };
  let bufPos: { x: number; y: number };
  let semY: number;
  let botY: number;
  let semGap: number;

  if (v.narrow) {
    const g = 14;
    const total = threadH + g + bufH + g + semH + g + pillH;
    const top = (v.h - total) / 2;
    pPos = { x: v.cx - 96, y: top + threadH / 2 };
    cPos = { x: v.cx + 96, y: top + threadH / 2 };
    bufPos = { x: v.cx, y: top + threadH + g + bufH / 2 };
    semY = top + threadH + g + bufH + g + semH / 2;
    botY = top + threadH + g + bufH + g + semH + g + pillH / 2;
    semGap = 128;
  } else {
    const row1H = Math.max(threadH, bufH);
    const g1 = 44;
    const g2 = 34;
    const total = row1H + g1 + semH + g2 + pillH;
    const top = (v.h - total) / 2;
    const row1Y = top + row1H / 2;
    pPos = { x: v.cx - 294, y: row1Y };
    bufPos = { x: v.cx, y: row1Y };
    cPos = { x: v.cx + 294, y: row1Y };
    semY = top + row1H + g1 + semH / 2;
    botY = top + row1H + g1 + semH + g2 + pillH / 2;
    semGap = 266;
  }

  const slotW = v.pick(84, 72);
  const slotH = v.pick(54, 38);
  const slotGap = v.pick(104, 96);
  const slotY = bufPos.y + v.pick(8, 6);

  const botText = s.deadlock
    ? ko
      ? "교착 상태: C 는 full, P 는 mutex 를 기다림"
      : "Deadlock: C waits on full, P waits on mutex"
    : ko
      ? `empty(${s.sem.empty}) + full(${s.sem.full}) + 진행(${s.inFlight}) = 2`
      : `empty(${s.sem.empty}) + full(${s.sem.full}) + in-flight(${s.inFlight}) = 2`;

  return (
    <>
      <Zone
        key="buf-zone"
        x={bufPos.x}
        y={bufPos.y}
        w={bufW}
        h={bufH}
        label={ko ? "버퍼 buf (2칸)" : "Buffer buf (2 slots)"}
        tone={s.touchedSlot !== null ? "active" : "idle"}
        on={s.touchedSlot !== null}
      />
      <Shelf key="shelf" x={bufPos.x} y={slotY + slotH / 2 + v.pick(9, 7)} w={v.pick(204, 186)} />
      {[0, 1].map((i) => {
        const val = s.buf[i];
        const x = spread(bufPos.x, 2, slotGap, i);
        return (
          <Block
            key={`slot-${i}`}
            x={x}
            y={slotY}
            w={slotW}
            h={slotH}
            depth={v.pick(9, 6)}
            tone={val === null ? "ghost" : s.touchedSlot === i ? "focus" : "teal"}
            lift={s.touchedSlot === i}
            label={val ?? ""}
            size={v.pick(22, 16)}
          />
        );
      })}
      <Card
        key="card-P"
        x={pPos.x}
        y={pPos.y}
        w={threadW}
        size={size}
        depth={v.pick(10, 6)}
        tone={cardTone(s.p.status, s.actor === "P", s.deadlock)}
        lift={s.actor === "P"}
        title={ko ? "생산자 P" : "Producer P"}
        rows={[
          {
            name: ko ? "호출" : "call",
            value: s.p.action,
            tone: s.actor === "P" ? "focus" : undefined,
          },
          {
            name: ko ? "상태" : "state",
            value: statusText(s.p.status, s.p.holdsMutex, ko),
            mono: false,
            tone: s.p.status === "sleep" ? "danger" : undefined,
          },
        ]}
      />
      <Card
        key="card-C"
        x={cPos.x}
        y={cPos.y}
        w={threadW}
        size={size}
        depth={v.pick(10, 6)}
        tone={cardTone(s.c.status, s.actor === "C", s.deadlock)}
        lift={s.actor === "C"}
        title={ko ? "소비자 C" : "Consumer C"}
        rows={[
          {
            name: ko ? "호출" : "call",
            value: s.c.action,
            tone: s.actor === "C" ? "focus" : undefined,
          },
          {
            name: ko ? "상태" : "state",
            value: statusText(s.c.status, s.c.holdsMutex, ko),
            mono: false,
            tone: s.c.status === "sleep" ? "danger" : undefined,
          },
        ]}
      />
      {SEMS.map((name, i) => {
        const waiter = s.waitOn[name];
        const changed = s.changedSem.includes(name);
        const semTone: Tone = waiter ? "danger" : changed ? "violet" : "dark";
        return (
          <Card
            key={`sem-${name}`}
            x={spread(v.cx, 3, semGap, i)}
            y={semY}
            w={semW}
            size={semSize}
            depth={v.pick(10, 6)}
            tone={semTone}
            lift={changed}
            title={name}
            rows={[
              {
                name: ko ? "값" : "val",
                value: String(s.sem[name]),
                tone: changed ? "focus" : undefined,
              },
              {
                name: ko ? "대기" : "wait",
                value: waiter ?? "-",
                tone: waiter ? "danger" : undefined,
              },
            ]}
          />
        );
      })}
      <Pill
        key="bot"
        x={v.cx}
        y={botY}
        text={botText}
        tone={s.deadlock ? "danger" : s.summary ? "done" : "idle"}
        size={pillSize}
      />
    </>
  );
}

export function SemaphoreBoundedBufferScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "세마포어 셋의 유한 버퍼" : "Bounded buffer with three semaphores"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SemBufState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
