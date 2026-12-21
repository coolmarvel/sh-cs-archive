"use client";

// 리눅스 공정 스케줄러와 nice (OS-018). 위에서부터 vruntime 줄 둘(일마다, 컨테이너 시나리오는 그룹마다), 눈금(ms),
// 알약 둘(한 번에 3 ms, 지금까지의 몫), 표(작업마다 nice, 무게, 실제로 쓴 CPU, vruntime). 줄 위 상자의 자리가 vruntime 이라,
// 가장 뒤처진 상자가 CPU 를 받아 앞으로 나간다. 무게가 작은 일은 같은 3 ms 에 더 멀리 뛴다.
import {
  Block,
  Board,
  Pill,
  Say,
  ScenePlayer,
  Zone,
  type BoardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { TURN } from "./model";
import { describe, scenarios, type CfsState } from "./frames";

const pillWidth = (text: string, size: number) =>
  [...text].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size + size * 1.5;

function actors(s: CfsState, v: StageView, ko: boolean) {
  const size = v.pick(17, 12.5);
  const small = v.pick(15, 12);
  const grouped = s.groups.length > 0;
  const lanes = grouped
    ? s.groups.map((g, i) => ({
        key: `g-${g}`,
        name: g,
        label: ko ? `그룹 ${g}` : `group ${g}`,
        value: Number(s.groupVruntime[i]),
        hot: s.ran !== null && s.tasks[s.ran].group === g,
      }))
    : s.tasks.map((t, i) => ({
        key: `t-${t.name}`,
        name: t.name,
        label: `nice ${t.nice}`,
        value: Number(s.vruntime[i]),
        hot: s.ran === i,
      }));
  // 1. 줄과 눈금
  const nameCol = v.pick(70, 48);
  const nameGap = v.pick(14, 6);
  const zoneW = v.pick(680, 322);
  const inset = v.pick(30, 20);
  const zx0 = v.cx - (nameCol + nameGap + zoneW) / 2 + nameCol + nameGap;
  const xL = zx0 + inset;
  const span = zoneW - inset * 2;
  const xAt = (vr: number) => xL + (vr / s.scale) * span;
  const laneH = v.pick(54, 40);
  const laneStep = v.pick(66, 48);
  const tickGap = v.pick(18, 12);
  const stackH = laneH / 2 + (lanes.length - 1) * laneStep + laneH / 2 + tickGap + small * 0.55;
  // 2. 알약과 표
  const chipSize = v.pick(15, 12);
  const chipH = chipSize * 1.75;
  const gap = v.pick(18, 12);
  const tableSize = v.pick(15, 12);
  const slots = s.tasks.length + 1;
  const tableH = tableSize * 1.75 + slots * tableSize * 1.9 + (slots - 1) * tableSize * 0.5;
  const total = stackH + gap + chipH + gap + tableH;
  const top = (v.h - total) / 2;
  const laneY = (k: number) => top + laneH / 2 + k * laneStep;
  const tickY = laneY(lanes.length - 1) + laneH / 2 + tickGap;
  const chipY = top + stackH + gap + chipH / 2;
  const tableY = chipY + chipH / 2 + gap + tableH / 2;
  const ticks: number[] = [];
  for (let t = 0; t <= s.scale; t += 10) ticks.push(t);

  const totalCpu = s.cpu.reduce((a, b) => a + b, 0);
  const share = (names: string[], parts: number[]) =>
    totalCpu === 0
      ? ko
        ? "몫: 아직 없음"
        : "Share: none yet"
      : `${ko ? "몫" : "Share"}: ${names.map((n, i) => `${n} ${Math.round((parts[i] / totalCpu) * 1000) / 10}%`).join(", ")}`;
  const shareText = grouped
    ? share(
        s.groups,
        s.groups.map((g) => s.tasks.reduce((a, t, i) => a + (t.group === g ? s.cpu[i] : 0), 0)),
      )
    : share(
        s.tasks.map((t) => t.name),
        s.cpu,
      );
  const chips: { key: string; text: string; tone: Tone }[] = [
    { key: "turn", text: ko ? `한 번에 ${TURN} ms` : `${TURN} ms per turn`, tone: "idle" },
    { key: "share", text: shareText, tone: s.summary ? "focus" : "idle" },
  ];
  const chipW = chips.map((c) => pillWidth(c.text, chipSize));
  const chipGap = v.pick(18, 10);
  let cx = v.cx - (chipW.reduce((a, b) => a + b, 0) + chipGap * (chips.length - 1)) / 2;
  const chipX = chipW.map((w) => {
    const x = cx + w / 2;
    cx += w + chipGap;
    return x;
  });

  const cols = grouped
    ? [
        { label: ko ? "작업" : "Task", w: v.pick(70, 44) },
        { label: ko ? "그룹" : "Group", w: v.pick(80, 56) },
        { label: "CPU", w: v.pick(70, 46) },
        { label: "vruntime", w: v.pick(110, 76) },
      ]
    : [
        { label: ko ? "작업" : "Task", w: v.pick(70, 44) },
        { label: "nice", w: v.pick(60, 40) },
        { label: ko ? "무게" : "Weight", w: v.pick(90, 60) },
        { label: "CPU", w: v.pick(70, 46) },
        { label: "vruntime", w: v.pick(110, 76) },
      ];
  const rows: BoardRow[] = s.tasks.map((t, i) => ({
    key: t.name,
    cells: grouped
      ? [t.name, t.group ?? "-", String(s.cpu[i]), s.vruntime[i]]
      : [t.name, String(t.nice), String(t.weight), String(s.cpu[i]), s.vruntime[i]],
    tone: s.ran === i ? "active" : undefined,
  }));

  return (
    <>
      {lanes.map((l, k) => (
        <Zone
          key={`lane-${l.key}`}
          x={zx0 + zoneW / 2}
          y={laneY(k)}
          w={zoneW}
          h={laneH}
          tone="ghost"
        />
      ))}
      {lanes.map((l, k) => (
        <Say
          key={`name-${l.key}`}
          x={zx0 - nameGap}
          y={laneY(k)}
          text={l.label}
          size={small}
          anchor="end"
        />
      ))}
      {ticks.map((t) => (
        <Say key={`tick${t}`} x={xAt(t)} y={tickY} text={String(t)} size={small} />
      ))}
      {lanes.map((l, k) => (
        <Block
          key={`mark-${l.key}`}
          x={xAt(l.value)}
          y={laneY(k)}
          w={v.pick(52, 36)}
          h={v.pick(40, 30)}
          depth={v.pick(7, 4)}
          tone={l.hot ? "active" : "idle"}
          lift={l.hot}
          label={l.name}
          size={size}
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
      <Board
        key="table"
        x={v.cx}
        y={tableY}
        cols={cols}
        rows={rows}
        slots={slots}
        size={tableSize}
      />
    </>
  );
}

export function LinuxCfsAndNiceScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "vruntime 이 가장 작은 일이 돈다" : "The task with the smallest vruntime runs"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CfsState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
