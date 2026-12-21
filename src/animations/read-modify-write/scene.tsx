"use client";

// 더하기 한 줄도 세 걸음 (OS-011). 메모리의 count, 스레드 카드 둘(레지스터 eax 와 상태), 실행 중인 카드를 둘러싼 CPU 구역,
// 두 스레드가 함께 실행하는 명령 목록과 그 양옆에서 스레드마다 다음 명령을 가리키는 칩(T1 왼쪽, T2 오른쪽), 맨 아래 끝낸
// 더하기와 잃은 증가. 색: 청록 count, 파랑은 CPU 위의 스레드와 이번에 실행한 명령, 주황은 이번에 읽거나 바뀐 값(lock 을
// 붙인 뒤 count 를 쥔 단계의 count 포함), 빨강은 잃음과 기다림. CPU 둘 시나리오의 레지스터 줄 이름은 "읽은 값" 이다.
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  cardHeight,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  LISTING,
  WHO,
  describe,
  lost,
  scenarios,
  type Op,
  type RmwState,
  type Th,
  type Who,
} from "./frames";

const STATE_LABEL: Record<Th["state"], [string, string]> = {
  run: ["CPU", "CPU"],
  saved: ["저장됨", "saved"],
  wait: ["기다림", "waiting"],
  done: ["끝", "done"],
  ready: ["준비", "ready"],
};

const CARD_TONE: Record<Th["state"], Tone> = {
  run: "active",
  saved: "idle",
  wait: "danger",
  done: "done",
  ready: "idle",
};

const CHIP_TONE: Record<Th["state"], Tone> = {
  run: "active",
  saved: "idle",
  wait: "danger",
  done: "done",
  ready: "idle",
};

/** 이번 단계에 그 스레드가 실행한 명령 줄 (없으면 -1) */
function rowOf(op: Op): number {
  if (op === "load" || op === "read" || op === "write" || op === "hold") return 0;
  if (op === "add") return 1;
  if (op === "store") return 2;
  return -1;
}

export function actors(s: RmwState, v: StageView, ko: boolean) {
  const lines = LISTING[s.listing];
  const wide = !v.narrow;
  // 넓은 쪽: 위 줄에 T1 카드, count, T2 카드. 좁은 쪽: 맨 위 count, 그 아래 두 카드
  const countX = v.cx;
  const countY = v.pick(122, 42);
  const countW = v.pick(180, 110);
  const countH = v.pick(80, 56);
  const cardSize = v.pick(17, 13);
  const cardW = v.pick(200, 168);
  const cardH = cardHeight(2, cardSize, true);
  const cardX = (w: Who) => v.cx + (w === "T1" ? -1 : 1) * v.pick(330, 96);
  const cardY = v.pick(140, 154);
  // CPU 구역은 실행 중인 스레드의 카드를 둘러싼다. 위쪽에 이름 자리를 둔다
  const zoneTop = v.pick(44, 34);
  const zoneW = cardW + v.pick(30, 12);
  const zoneH = cardH + zoneTop + v.pick(12, 8);
  const zoneY = cardY - cardH / 2 - zoneTop + zoneH / 2;
  const rowW = v.pick(340, 216);
  const rowH = v.pick(44, 32);
  const gap = v.pick(56, 38);
  const midY = v.pick(320, 290);
  const rowY = (i: number) => midY + (i - (lines.length - 1) / 2) * gap;
  const chipW = v.pick(56, 40);
  const chipX = (w: Who) => v.cx + (w === "T1" ? -1 : 1) * (rowW / 2 + chipW / 2 + v.pick(14, 6));
  const chipY = (t: Th) => (t.at < lines.length ? rowY(t.at) : rowY(lines.length - 1) + gap);
  const pillY = v.pick(484, 426);
  const acted = (w: Who) => s.act.find((a) => a.who === w);
  const ranRow = new Map<number, Who>();
  for (const a of s.act) if (rowOf(a.op) >= 0) ranRow.set(rowOf(a.op), a.who);
  const memOps: Op[] = ["load", "store", "read", "write"];
  const touched = s.act.some((a) => memOps.includes(a.op) || a.op === "hold");
  const wires = s.act
    .filter((a) => memOps.includes(a.op))
    .map((a) => {
      const k = a.who === "T1" ? -1 : 1;
      const mem = wide
        ? { x: countX + k * (countW / 2 + 6), y: countY }
        : { x: countX + k * countW * 0.3, y: countY + countH / 2 + 6 };
      const card = wide
        ? { x: cardX(a.who) - k * (cardW / 2 + 6), y: countY }
        : { x: cardX(a.who) - k * cardW * 0.25, y: cardY - cardH / 2 - 6 };
      const up = a.op === "store" || a.op === "write";
      return { key: `w-${a.who}-${a.op}`, from: up ? card : mem, to: up ? mem : card };
    });
  const regName = s.listing === "three" ? "eax" : ko ? "읽은 값" : "value read";
  const cpuName = (i: number) => (s.cpus === 1 ? "CPU" : `CPU ${i}`);
  const where = (w: Who) => {
    const st = s.t[w].state;
    if (st === "run") return cpuName(s.cpu.indexOf(w));
    return STATE_LABEL[st][ko ? 0 : 1];
  };
  const pillText = ko
    ? `끝낸 더하기 ${s.done}, 잃은 증가 ${lost(s)}`
    : `${s.done} increments done, ${lost(s)} lost`;
  return (
    <>
      {s.cpu.map((w, i) => (
        <Zone
          key={`cpu-${i}`}
          x={cardX(w)}
          y={zoneY}
          w={zoneW}
          h={zoneH}
          label={cpuName(i)}
          tone={s.t[w].state === "run" ? "active" : "idle"}
          on={s.t[w].state === "run" && !s.summary}
        />
      ))}
      <Block
        key="count"
        x={countX}
        y={countY}
        w={countW}
        h={countH}
        tone={touched ? "focus" : "teal"}
        lift={touched}
        label={String(s.count)}
        sub="count"
        size={v.pick(30, 24)}
      />
      {lines.map((line, i) => (
        <Block
          key={`row-${s.listing}-${i}`}
          x={v.cx}
          y={rowY(i)}
          w={rowW}
          h={rowH}
          depth={v.pick(7, 5)}
          tone={ranRow.has(i) ? "active" : "idle"}
          lift={ranRow.has(i)}
          label={line}
          size={v.pick(18, 12.5)}
        />
      ))}
      {WHO.map((w) => (
        <Block
          key={`chip-${w}`}
          x={chipX(w)}
          y={chipY(s.t[w])}
          w={chipW}
          h={v.pick(34, 28)}
          depth={v.pick(6, 4)}
          tone={CHIP_TONE[s.t[w].state]}
          label={w}
          size={v.pick(17, 13)}
        />
      ))}
      {wires.map((wire) => (
        <Wire key={wire.key} from={wire.from} to={wire.to} tone="focus" active arrow />
      ))}
      {WHO.map((w) => {
        const a = acted(w);
        const regChanged = Boolean(
          a && s.t[w].reg !== null && ["load", "add", "read", "write", "restore"].includes(a.op),
        );
        const stateChanged = Boolean(a && ["save", "restore", "hold", "wait"].includes(a.op));
        return (
          <Card
            key={`card-${w}`}
            x={cardX(w)}
            y={cardY}
            w={cardW}
            size={cardSize}
            tone={CARD_TONE[s.t[w].state]}
            lift={s.t[w].state === "run" && !s.summary}
            title={w}
            rows={[
              {
                name: regName,
                value: s.t[w].reg === null ? "-" : String(s.t[w].reg),
                tone: regChanged ? "focus" : undefined,
              },
              {
                name: ko ? "상태" : "state",
                value: where(w),
                mono: false,
                tone: stateChanged ? (s.t[w].state === "wait" ? "danger" : "focus") : undefined,
              },
            ]}
          />
        );
      })}
      <Pill
        key="tally"
        x={v.cx}
        y={pillY}
        text={pillText}
        tone={lost(s) > 0 ? "danger" : s.summary ? "done" : "idle"}
        size={v.pick(17, 12.5)}
      />
    </>
  );
}

export function ReadModifyWriteScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "count = count + 1 의 세 걸음" : "The three steps of count = count + 1"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: RmwState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
