"use client";

// 스핀락: 기다리며 도는 잠금. 위에서부터 CPU 하나의 시간 줄(칸마다 그 칸을 쓴 스레드: 파랑은 임계 구역 일, 빨강은 돌기,
// 주황은 확인만 하고 양보하거나 잠든 칸), 차례가 바뀐 시각, 알약 둘(버린 칸, 문맥 교환), 구역 넷(CPU, 준비, 잠듦, 끝남).
// 잠금은 보라 알약 하나로, 쥔 스레드 아래에 붙어 다닌다. 우선순위 역전 장면과 같은 배치다.
import { Block, Pill, Say, ScenePlayer, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  HORIZON,
  QUANTUM,
  describe,
  scenarios,
  type CellKind,
  type Name,
  type SpinState,
} from "./frames";

const NAMES: readonly Name[] = ["T1", "T2"];
const CELL_TONE: Record<CellKind, Tone> = { cs: "active", spin: "danger", try: "focus" };

function toneOf(s: SpinState, n: Name): Tone {
  if (s.done.includes(n)) return "done";
  if (s.running === n) return "active";
  if (s.asleep.includes(n)) return "danger";
  return "idle";
}

function actors(s: SpinState, v: StageView, ko: boolean) {
  const size = v.pick(17, 12.5);
  const small = v.pick(15, 12);
  const cell = v.pick(50, 24);
  const cellH = v.pick(46, 28);
  const pad = v.pick(8, 5);
  const marksGap = v.pick(22, 12);
  const titleH = small * 1.2;
  const g0 = v.pick(12, 8);
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const gap = v.pick(20, 14);
  const zh = v.pick(150, 104);
  const total = titleH + g0 + pad + cellH + pad + marksGap + small * 0.55 + gap + chipH + gap + zh;
  const top = (v.h - total) / 2;
  const titleY = top + titleH / 2;
  const y1 = top + titleH + g0 + pad + cellH / 2;
  const marksY = y1 + cellH / 2 + pad + marksGap;
  const chipY = marksY + small * 0.55 + gap + chipH / 2;
  const ry = chipY + chipH / 2 + gap + zh / 2;
  const x0 = v.cx - (HORIZON * cell) / 2;

  const bw = v.pick(56, 32);
  const bh = v.pick(60, 40);
  const bgap = v.pick(10, 5);
  const fit = (k: number) => k * bw + (k - 1) * bgap + v.pick(36, 14);
  const widths = [
    v.pick(140, 64),
    Math.max(v.pick(190, 80), fit(2)),
    Math.max(v.pick(160, 76), fit(1)),
    Math.max(v.pick(200, 100), fit(2)),
  ];
  const zgap = v.pick(34, 8);
  const span = widths.reduce((a, b) => a + b, 0) + zgap * (widths.length - 1);
  const xs: number[] = [];
  let at = v.cx - span / 2;
  for (const w of widths) {
    xs.push(at + w / 2);
    at += w + zgap;
  }
  const by = ry + v.pick(-3, 1);
  const rowX = (z: number, k: number, count: number) => xs[z] + (k - (count - 1) / 2) * (bw + bgap);
  const place = new Map<Name, number>();
  if (s.running) place.set(s.running, xs[0]);
  s.ready.forEach((n, k) => place.set(n, rowX(1, k, s.ready.length)));
  s.asleep.forEach((n, k) => place.set(n, rowX(2, k, s.asleep.length)));
  s.done.forEach((n, k) => place.set(n, rowX(3, k, s.done.length)));
  const lockX = s.holder ? place.get(s.holder) : undefined;
  const lockY = by + bh / 2 + v.pick(6, 4) + chipH / 2;

  const chips = [
    {
      key: "wasted",
      text: ko ? `버린 칸 ${s.wasted}` : `Wasted cells: ${s.wasted}`,
      tone: (s.wasted ? "danger" : "idle") as Tone,
    },
    {
      key: "switches",
      text: ko ? `문맥 교환 ${s.switches}` : `Context switches: ${s.switches}`,
      tone: (s.summary ? "focus" : "idle") as Tone,
    },
  ];
  const chipW = chips.map(
    (c) =>
      [...c.text].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * chipSize +
      chipSize * 1.5,
  );
  const chipGap = v.pick(18, 10);
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

  return (
    <>
      <Say
        key="title"
        x={v.cx}
        y={titleY}
        text={
          ko ? `CPU 하나, 타임 슬라이스 ${QUANTUM} 칸` : `One CPU, time slice of ${QUANTUM} cells`
        }
        size={small}
      />
      <Zone
        key="timeline"
        x={v.cx}
        y={y1}
        w={HORIZON * cell + pad * 2}
        h={cellH + pad * 2}
        tone="ghost"
      />
      {s.cells.map((c, k) => (
        <Block
          key={`c${k}`}
          x={x0 + (k + 0.5) * cell}
          y={y1}
          w={cell - v.pick(8, 4)}
          h={cellH}
          depth={v.pick(5, 3)}
          tone={c ? CELL_TONE[c.kind] : "ghost"}
          label={c ? c.who : "-"}
          size={size}
        />
      ))}
      {s.marks.map((t) => (
        <Say
          key={`m${t}`}
          x={x0 + t * cell}
          y={marksY}
          text={String(t)}
          size={small}
          tone={t === s.t && !s.summary ? "focus" : undefined}
        />
      ))}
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
      <Zone
        key="z-cpu"
        x={xs[0]}
        y={ry}
        w={widths[0]}
        h={zh}
        label="CPU"
        tone={s.running ? "active" : "idle"}
        on={s.running !== null}
      />
      <Zone key="z-ready" x={xs[1]} y={ry} w={widths[1]} h={zh} label={ko ? "준비" : "Ready"} />
      <Zone
        key="z-asleep"
        x={xs[2]}
        y={ry}
        w={widths[2]}
        h={zh}
        label={ko ? "잠듦" : "Asleep"}
        tone={s.asleep.length ? "danger" : "idle"}
      />
      <Zone
        key="z-done"
        x={xs[3]}
        y={ry}
        w={widths[3]}
        h={zh}
        label={ko ? "끝남" : "Done"}
        tone="done"
      />
      {NAMES.map((name) => {
        const x = place.get(name);
        if (x === undefined) return null;
        return (
          <Block
            key={`th-${name}`}
            x={x}
            y={by}
            w={bw}
            h={bh}
            tone={toneOf(s, name)}
            label={name}
            size={v.pick(18, 13)}
            lift={s.running === name}
          />
        );
      })}
      {lockX !== undefined ? (
        <Pill
          key="lock"
          x={lockX}
          y={lockY}
          text={ko ? "잠금" : "lock"}
          tone="violet"
          size={chipSize}
        />
      ) : null}
    </>
  );
}

export function SpinlockScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "스핀락: CPU 하나에서 기다리기" : "Spinlocks: waiting on one CPU"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SpinState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
