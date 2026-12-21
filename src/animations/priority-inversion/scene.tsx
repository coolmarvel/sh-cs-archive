"use client";

// 우선순위 역전과 상속 (OS-018). 위에서부터 간트 두 줄(칸마다 CPU 를 쓴 스레드, 잠금을 쥔 스레드), 알약 둘(큰 수가 높다는 약속,
// H 가 잠금을 기다린 시간), 구역 넷(CPU, 준비, 잠금 대기, 끝남). 스레드 상자의 작은 글자는 지금 우선순위라 상속이 L 을 10 에서
// 30 으로 올리는 것이 보인다. 잠금은 보라색 하나로 묶었다: 간트의 잠금 줄과 쥔 스레드 아래에 붙어 다니는 잠금 알약.
import { Block, Pill, Say, ScenePlayer, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { HORIZON, THREADS, describe, scenarios, type InvState, type Name } from "./frames";

/** 한 스레드의 지금 색: 끝 done, 도는 중 active, 잠금에 막힘 danger, 나머지 idle */
function toneOf(s: InvState, n: Name): Tone {
  if (s.done.includes(n)) return "done";
  if (s.running === n) return "active";
  if (s.blocked.includes(n)) return "danger";
  return "idle";
}

function actors(s: InvState, v: StageView, ko: boolean) {
  const size = v.pick(17, 12.5);
  const small = v.pick(15, 12);
  // 1. 간트 두 줄: 왼쪽에 줄 이름, 오른쪽에 13 칸. 이름까지 한 덩어리로 가운데에 놓는다
  const cell = v.pick(52, 25);
  const cellH = v.pick(44, 26);
  const rowStep = v.pick(54, 32);
  const nameCol = v.pick(40, 28);
  const nameGap = v.pick(16, 8);
  const x0 = v.cx - (nameCol + nameGap + HORIZON * cell) / 2 + nameCol + nameGap;
  const pad = v.pick(8, 5);
  const marksGap = v.pick(22, 12);
  const ganttTop = cellH / 2 + pad;
  const ganttBottom = rowStep + cellH / 2 + pad + marksGap + small * 0.55;
  // 2. 알약 줄과 구역
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const gap = v.pick(20, 14);
  const zh = v.pick(150, 104);
  const total = ganttTop + ganttBottom + gap + chipH + gap + zh;
  const top = (v.h - total) / 2;
  const y1 = top + ganttTop;
  const y2 = y1 + rowStep;
  const marksY = y2 + cellH / 2 + pad + marksGap;
  const chipY = top + ganttTop + ganttBottom + gap + chipH / 2;
  const ry = chipY + chipH / 2 + gap + zh / 2;

  const marks = new Set<number>([0, s.gantt.length]);
  s.gantt.forEach((g, k) => {
    if (k > 0 && (g !== s.gantt[k - 1] || s.lockRow[k] !== s.lockRow[k - 1])) marks.add(k);
  });

  const bw = v.pick(56, 32);
  const bh = v.pick(60, 40);
  const bgap = v.pick(10, 5);
  const fit = (k: number) => k * bw + (k - 1) * bgap + v.pick(36, 14);
  const widths = [
    v.pick(140, 64),
    Math.max(v.pick(190, 80), fit(2)),
    v.pick(160, 76),
    Math.max(v.pick(200, 100), fit(3)),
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
  s.blocked.forEach((n, k) => place.set(n, rowX(2, k, s.blocked.length)));
  s.done.forEach((n, k) => place.set(n, rowX(3, k, s.done.length)));
  const lockX = s.holder ? place.get(s.holder) : undefined;
  const lockY = by + bh / 2 + v.pick(6, 4) + chipH / 2;

  const chips = [
    { key: "rule", text: ko ? "큰 수가 높음" : "Bigger number wins", tone: "idle" as Tone },
    {
      key: "wait",
      text: ko ? `H 의 잠금 대기 ${s.hWait}` : `H's lock wait: ${s.hWait}`,
      tone: (s.blocked.includes("H") ? "danger" : s.summary ? "focus" : "idle") as Tone,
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
      <Zone
        key="gantt"
        x={x0 + (HORIZON * cell) / 2}
        y={(y1 + y2) / 2}
        w={HORIZON * cell + pad * 2}
        h={rowStep + cellH + pad * 2}
        tone="ghost"
      />
      <Say key="row-cpu" x={x0 - nameGap} y={y1} text="CPU" size={small} anchor="end" />
      <Say
        key="row-lock"
        x={x0 - nameGap}
        y={y2}
        text={ko ? "잠금" : "Lock"}
        size={small}
        anchor="end"
        tone="violet"
      />
      {s.gantt.map((g, k) => (
        <Block
          key={`c${k}`}
          x={x0 + (k + 0.5) * cell}
          y={y1}
          w={cell - v.pick(8, 4)}
          h={cellH}
          depth={v.pick(5, 3)}
          tone={g ? toneOf(s, g) : "ghost"}
          label={g ?? "-"}
          size={size}
        />
      ))}
      {s.lockRow.map((g, k) => (
        <Block
          key={`k${k}`}
          x={x0 + (k + 0.5) * cell}
          y={y2}
          w={cell - v.pick(8, 4)}
          h={cellH}
          depth={v.pick(5, 3)}
          tone={g ? "violet" : "ghost"}
          label={g ?? "-"}
          size={size}
        />
      ))}
      {[...marks].map((t) => (
        <Say
          key={`m${t}`}
          x={x0 + t * cell}
          y={marksY}
          text={String(t)}
          size={small}
          tone={t === s.t ? "focus" : undefined}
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
        key="z-blocked"
        x={xs[2]}
        y={ry}
        w={widths[2]}
        h={zh}
        label={ko ? "잠금 대기" : "Blocked"}
        tone={s.blocked.length ? "danger" : "idle"}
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
      {THREADS.map(({ name }) => {
        const x = place.get(name);
        if (x === undefined) return null;
        return (
          <Block
            key={`th-${name}`}
            x={x}
            y={by}
            w={bw}
            h={bh}
            depth={v.pick(8, 5)}
            tone={toneOf(s, name)}
            lift={s.running === name}
            label={name}
            sub={String(s.prio[name])}
            size={size}
          />
        );
      })}
      {lockX !== undefined ? (
        <Pill
          key="lock"
          x={lockX}
          y={lockY}
          text={ko ? "잠금" : "Lock"}
          tone="violet"
          size={chipSize}
        />
      ) : null}
    </>
  );
}

export function PriorityInversionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "우선순위 역전과 우선순위 상속" : "Priority inversion and priority inheritance"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: InvState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
