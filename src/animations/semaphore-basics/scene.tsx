"use client";

// 세마포어: 정수와 두 동작 (레슨 semaphore-basics). 위에 알약 둘(세마포어 값 s, 방 안 스레드 수 또는 data 상태),
// 아래에 구역 셋(밖, 줄: 잠들어 기다림, 방). 넓은 무대는 가로, 좁은 무대는 세로로 놓는다.
import {
  Block,
  Pill,
  ScenePlayer,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, insideCount, scenarios, type SemBasicsState, type ThreadId } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function toneOf(s: SemBasicsState, t: ThreadId): Tone {
  if (s.place[t] === "in") return "active";
  if (s.place[t] === "wait") return "danger";
  return s.done[t] ? "done" : "idle";
}

function actors(s: SemBasicsState, v: StageView, ko: boolean) {
  const throttle = s.mode === "throttle";
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const size = v.pick(19, 14);
  const bw = v.pick(64, 52);
  const bh = v.pick(56, 44);
  const gap = v.pick(26, 14);
  const widths = v.pick([286, 204, 286], [376, 376, 376]);
  const zh = v.pick(236, 98);
  const zgap = v.pick(24, 10);
  const zonesH = v.narrow ? zh * 3 + zgap * 2 : zh;
  const total = chipH + gap + zonesH;
  const top = (v.h - total) / 2;
  const chipY = top + chipH / 2;
  const zonesTop = top + chipH + gap;
  const span = widths.reduce((a, b) => a + b, 0) + zgap * 2;
  const zone = (k: number) =>
    v.narrow
      ? { x: v.cx, y: zonesTop + zh / 2 + k * (zh + zgap) }
      : {
          x:
            v.cx -
            span / 2 +
            widths.slice(0, k).reduce((a, b) => a + b, 0) +
            k * zgap +
            widths[k] / 2,
          y: zonesTop + zh / 2,
        };
  const [zOut, zWait, zRoom] = [zone(0), zone(1), zone(2)];

  const place = new Map<ThreadId, { x: number; y: number }>();
  if (throttle) {
    // 밖: 넓은 화면은 3 + 2 두 줄, 좁은 화면은 한 줄 5칸
    s.threads.forEach((t, i) => {
      if (s.place[t] !== "out") return;
      if (v.narrow) {
        place.set(t, { x: spread(zOut.x, 5, bw + 12, i), y: zOut.y + 10 });
      } else {
        const row = i < 3 ? 0 : 1;
        const col = i < 3 ? i : i - 3;
        const n = row === 0 ? 3 : 2;
        place.set(t, {
          x: spread(zOut.x, n, bw + 18, col),
          y: zOut.y + (row === 0 ? -24 : 52),
        });
      }
    });
    // 줄: 기다리는 차례대로
    s.waiting.forEach((t, i) => {
      place.set(t, {
        x: spread(zWait.x, s.waiting.length, bw + v.pick(18, 14), i),
        y: zWait.y + v.pick(14, 10),
      });
    });
    // 방: 최대 3칸 고정 자리
    const inside = s.threads.filter((t) => s.place[t] === "in");
    inside.forEach((t, i) => {
      place.set(t, {
        x: spread(zRoom.x, 3, bw + v.pick(18, 22), i),
        y: zRoom.y + v.pick(14, 10),
      });
    });
  } else {
    // 순서 시나리오: P, C 둘
    s.threads.forEach((t, i) => {
      if (s.place[t] === "out") {
        place.set(t, {
          x: spread(zOut.x, 2, bw + v.pick(28, 24), i),
          y: zOut.y + v.pick(14, 10),
        });
      }
    });
    s.waiting.forEach((t, i) => {
      place.set(t, {
        x: spread(zWait.x, s.waiting.length, bw + 18, i),
        y: zWait.y + v.pick(14, 10),
      });
    });
    const inside = s.threads.filter((t) => s.place[t] === "in");
    inside.forEach((t) => {
      place.set(t, { x: zRoom.x - v.pick(56, 62), y: zRoom.y + v.pick(14, 10) });
    });
  }

  const chips: { key: string; text: string; tone: Tone }[] = [
    {
      key: "sem",
      text: `sem s = ${s.sem}`,
      tone: s.summary ? "focus" : s.sem === 0 ? "danger" : "violet",
    },
    throttle
      ? {
          key: "inside",
          text: ko ? `방 안 ${insideCount(s)} / 3` : `Inside ${insideCount(s)} / 3`,
          tone: s.summary ? "done" : insideCount(s) === 3 ? "active" : "idle",
        }
      : {
          key: "wait",
          text: ko ? `기다리는 스레드 ${s.waiting.length}` : `Waiting: ${s.waiting.length}`,
          tone: s.waiting.length ? "danger" : s.summary ? "done" : "idle",
        },
  ];
  const chipGap = v.pick(18, 10);
  const chipW = chips.map((c) => pillWidth(c.text, chipSize));
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

  return (
    <>
      {chips.map((c, k) => (
        <Pill
          key={`chip-${c.key}`}
          x={chipX[k]}
          y={chipY}
          text={c.text}
          tone={c.tone}
          size={chipSize}
        />
      ))}
      <Zone key="z-out" x={zOut.x} y={zOut.y} w={widths[0]} h={zh} label={ko ? "밖" : "Outside"} />
      <Zone
        key="z-wait"
        x={zWait.x}
        y={zWait.y}
        w={widths[1]}
        h={zh}
        label={ko ? "줄: 잠들어 기다림" : "Line: asleep"}
        tone={s.waiting.length ? "danger" : "idle"}
        on={s.waiting.length > 0}
      />
      <Zone
        key="z-room"
        x={zRoom.x}
        y={zRoom.y}
        w={widths[2]}
        h={zh}
        label={
          throttle
            ? ko
              ? "방: 최대 3개"
              : "Room: limit 3"
            : ko
              ? "방: 작업과 data"
              : "Room: work & data"
        }
        tone={insideCount(s) > 0 ? "active" : "idle"}
        on={insideCount(s) > 0}
      />
      {throttle
        ? [0, 1, 2].map((i) => (
            <Block
              key={`slot-${i}`}
              x={spread(zRoom.x, 3, bw + v.pick(18, 22), i)}
              y={zRoom.y + v.pick(14, 10)}
              w={bw}
              h={bh}
              tone="ghost"
            />
          ))
        : null}
      {!throttle ? (
        <Block
          key="data"
          x={zRoom.x + v.pick(56, 62)}
          y={zRoom.y + v.pick(14, 10)}
          w={v.pick(92, 74)}
          h={v.pick(60, 48)}
          depth={v.pick(10, 7)}
          tone={s.dataTouched === "write" ? "focus" : s.data !== null ? "teal" : "idle"}
          lift={s.dataTouched !== null}
          label={s.data === null ? "?" : String(s.data)}
          sub="data"
          size={size}
        />
      ) : null}
      {s.threads.map((t) => {
        const at = place.get(t)!;
        return (
          <Block
            key={`th-${t}`}
            x={at.x}
            y={at.y}
            w={bw}
            h={bh}
            depth={v.pick(10, 7)}
            tone={toneOf(s, t)}
            lift={s.active.includes(t)}
            label={t}
            size={size}
          />
        );
      })}
    </>
  );
}

export function SemaphoreBasicsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "세마포어: 동시 입장 제한과 순서 맞추기"
          : "Semaphores: limiting concurrency and ordering"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SemBasicsState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
