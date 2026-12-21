"use client";

// MLFQ (OS-018). 위에서부터 간트 세 줄(OSTEP 그림처럼 줄 하나가 층 하나라 칸이 어느 줄에 있는지가 그때의 층이다), 시각 눈금,
// 알약 둘(어느 규칙인가, 지금까지 쓴 CPU), 구역(층마다 큐, 입출력, 끝남). 도는 일은 제 층 큐 맨 앞에 떠오른 상자다.
// 상자의 작은 글자는 그 층에서 쓴 시간 / 그 층의 퀀텀이라, 옛 규칙이 입출력 때 0 으로 되돌리는 것과 규칙 4 가 쌓는 것이 보인다.
import { Block, Pill, Say, ScenePlayer, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MlfqState } from "./frames";

const LANE = { ko: ["위", "가운데", "아래"], en: ["Top", "Mid", "Low"] };

function toneOf(s: MlfqState, i: number): Tone {
  if (s.finish[i] !== null) return "done";
  if (s.running === i) return "active";
  return "idle";
}

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function actors(s: MlfqState, v: StageView, ko: boolean) {
  const size = v.pick(17, 12.5);
  const small = v.pick(15, 12);
  const levels = s.slices.length;
  // 1. 간트 세 줄
  const cell = v.pick(Math.min(44, 640 / s.horizon), Math.min(24, 320 / s.horizon));
  const laneH = v.pick(36, 22);
  const laneStep = v.pick(44, 26);
  const nameCol = v.pick(52, 38);
  const nameGap = v.pick(12, 6);
  const x0 = v.cx - (nameCol + nameGap + s.horizon * cell) / 2 + nameCol + nameGap;
  const tickGap = v.pick(20, 13);
  const laneSpan = (levels - 1) * laneStep;
  const ganttH = laneH / 2 + laneSpan + laneH / 2 + tickGap + small * 0.55;
  // 2. 알약과 구역
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const gap = v.pick(18, 12);
  const zh = v.pick(100, 78);
  const zoneRows = v.narrow ? 2 : 1;
  const zonesH = zoneRows * zh + (zoneRows - 1) * v.pick(10, 8);
  const total = ganttH + gap + chipH + gap + zonesH;
  const top = (v.h - total) / 2;
  const laneY = (l: number) => top + laneH / 2 + l * laneStep;
  const tickY = laneY(levels - 1) + laneH / 2 + tickGap;
  const chipY = top + ganttH + gap + chipH / 2;
  const zoneTop = chipY + chipH / 2 + gap;

  // 눈금: 칸이 넓으면 모든 시각, 좁으면 2 나 5 마다. 지금 시각은 늘 적고, 너무 가까운 눈금은 뺀다
  const every = cell >= 28 ? 1 : cell >= 18 ? 2 : 5;
  const ticks: number[] = [];
  for (let t = 0; t <= s.horizon; t += every)
    if (t === s.t || Math.abs(t - s.t) * cell >= small * 1.9) ticks.push(t);
  if (!ticks.includes(s.t)) ticks.push(s.t);

  // 구역: 넓으면 한 줄, 좁으면 큐 셋 아래에 입출력과 끝남
  const bw = v.pick(50, 34);
  const bh = v.pick(48, 38);
  const bgap = v.pick(10, 5);
  const queueW = v.pick(170, 120);
  const ioW = v.pick(120, 120);
  const doneW = v.pick(150, 120);
  type Spot = { key: string; x: number; y: number; w: number };
  const spots: Spot[] = [];
  const lay = (row: { key: string; w: number }[], y: number, zgap: number) => {
    const span = row.reduce((a, r) => a + r.w, 0) + zgap * (row.length - 1);
    let at = v.cx - span / 2;
    for (const r of row) {
      spots.push({ key: r.key, x: at + r.w / 2, y, w: r.w });
      at += r.w + zgap;
    }
  };
  const queues = s.slices.map((_, l) => ({ key: `q${l}`, w: queueW }));
  const rest = [...(s.withIo ? [{ key: "io", w: ioW }] : []), { key: "done", w: doneW }];
  if (v.narrow) {
    lay(queues, zoneTop + zh / 2, 8);
    lay(rest, zoneTop + zh + 8 + zh / 2, 16);
  } else lay([...queues, ...rest], zoneTop + zh / 2, 20);
  const spot = (key: string) => spots.find((p) => p.key === key)!;
  const blockY = (z: Spot) => z.y - zh / 2 + v.pick(64, 52);
  const place = new Map<number, { x: number; y: number }>();
  const put = (z: Spot, list: readonly number[]) =>
    list.forEach((i, k) =>
      place.set(i, { x: z.x + (k - (list.length - 1) / 2) * (bw + bgap), y: blockY(z) }),
    );
  s.queues.forEach((q, l) => put(spot(`q${l}`), q));
  if (s.withIo) put(spot("io"), s.io);
  put(spot("done"), s.done);

  const chips: { key: string; text: string; tone: Tone }[] = [
    {
      key: "rule",
      text: s.accounting
        ? ko
          ? "규칙 4: 쓴 시간을 모두 셈"
          : "Rule 4: all time counts"
        : ko
          ? "옛 규칙 4b: 입출력하면 0 부터"
          : "Old rule 4b: I/O resets",
      tone: s.reset.length ? "focus" : "idle",
    },
    {
      key: "cpu",
      text: `${ko ? "쓴 CPU" : "CPU"}: ${s.names.map((n, i) => `${n} ${s.cpu[i]}`).join(", ")}`,
      tone: s.summary ? "focus" : "idle",
    },
  ];
  const chipW = chips.map((c) => pillWidth(c.text, chipSize));
  const chipGap = v.pick(18, 10);
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

  const lane = ko ? LANE.ko : LANE.en;
  return (
    <>
      {s.slices.map((_, l) => (
        <Zone
          key={`lane${l}`}
          x={x0 + (s.horizon * cell) / 2}
          y={laneY(l)}
          w={s.horizon * cell + v.pick(8, 4)}
          h={laneH + v.pick(8, 4)}
          tone="ghost"
        />
      ))}
      {s.slices.map((_, l) => (
        <Say
          key={`lname${l}`}
          x={x0 - nameGap}
          y={laneY(l)}
          text={lane[l]}
          size={small}
          anchor="end"
        />
      ))}
      {s.gantt.map((g, t) =>
        g.job === null ? null : (
          <Block
            key={`u${t}`}
            x={x0 + (t + 0.5) * cell}
            y={laneY(g.level)}
            w={cell - v.pick(6, 3)}
            h={laneH}
            depth={v.pick(5, 3)}
            tone={toneOf(s, g.job)}
            label={s.names[g.job]}
            size={size}
          />
        ),
      )}
      {ticks.map((t) => (
        <Say
          key={`m${t}`}
          x={x0 + t * cell}
          y={tickY}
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
      {s.slices.map((q, l) => {
        const z = spot(`q${l}`);
        const busy = s.running !== null && s.level[s.running] === l;
        return (
          <Zone
            key={`zq${l}`}
            x={z.x}
            y={z.y}
            w={z.w}
            h={zh}
            label={ko ? `${lane[l]}, 퀀텀 ${q}` : `${lane[l]}, quantum ${q}`}
            tone={busy ? "active" : "idle"}
            on={busy}
          />
        );
      })}
      {s.withIo ? (
        <Zone
          key="zio"
          x={spot("io").x}
          y={spot("io").y}
          w={ioW}
          h={zh}
          label={ko ? "입출력" : "I/O"}
          tone={s.io.length ? "focus" : "idle"}
        />
      ) : null}
      <Zone
        key="zdone"
        x={spot("done").x}
        y={spot("done").y}
        w={doneW}
        h={zh}
        label={ko ? "끝남" : "Done"}
        tone="done"
      />
      {s.names.map((n, i) => {
        const at = place.get(i);
        if (!at) return null;
        const finished = s.finish[i] !== null;
        return (
          <Block
            key={`job-${n}`}
            x={at.x}
            y={at.y}
            w={bw}
            h={bh}
            depth={v.pick(8, 5)}
            tone={toneOf(s, i)}
            lift={s.running === i}
            label={n}
            sub={finished ? undefined : `${s.used[i]}/${s.slices[s.level[i]]}`}
            size={size}
          />
        );
      })}
    </>
  );
}

export function MlfqScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "MLFQ: 여러 층의 큐가 일을 배워 간다" : "MLFQ: queues that learn what each job is like"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MlfqState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
