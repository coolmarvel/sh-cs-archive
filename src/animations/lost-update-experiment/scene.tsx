"use client";

// 두 스레드가 백만 번씩: 얼마나 잃나 (OS-011). 위에 메모리의 count, 그 아래 CPU 수, 가운데 스레드마다 한 줄씩 시간 줄
// (왼쪽 칩이 스레드 이름과 쥐고 있는 레지스터 값, 오른쪽으로 갈수록 나중), 맨 아래 끝낸 더하기와 잃은 증가.
// 같은 열의 조각은 같은 때에 돈 것이다. 색: 보라 T1, 청록 T2, 주황은 읽고 아직 쓰지 않은 값, 빨강은 지워진 증가와 그 원인.
// 같은 열의 두 쓰기로 잃으면 어느 쪽이 덮었는지 가릴 수 없어 조각 대신 count 상자를 빨강으로 칠한다.
import { Block, Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  WHO,
  clashed,
  describe,
  lost,
  scenarios,
  totalDone,
  type Bar,
  type LuState,
  type Who,
} from "./frames";

const THREAD_TONE: Record<Who, Tone> = { T1: "violet", T2: "teal" };

function barText(b: Bar, ko: boolean): { label: string; sub?: string } {
  if (b.kind === "run")
    return { label: `+${b.n}`, sub: b.lost ? (ko ? "지워짐" : "erased") : undefined };
  if (b.kind === "read") return { label: String(b.n), sub: ko ? "읽음" : "read" };
  return { label: String(b.n), sub: ko ? "씀" : "stored" };
}

function barTone(b: Bar): Tone {
  if (b.lost) return "danger";
  if (b.kind === "read") return "focus";
  return THREAD_TONE[b.who];
}

export function actors(s: LuState, v: StageView, ko: boolean) {
  const minW = v.pick(100, 52);
  const colW = s.cols.map((n) =>
    n > 0 ? Math.max(minW, v.pick(40, 18) * n + v.pick(50, 30)) : minW,
  );
  const chipW = v.pick(90, 50);
  const chipGap = v.pick(16, 6);
  const total = chipW + chipGap + colW.reduce((a, b) => a + b, 0);
  const left = v.cx - total / 2;
  const colX = colW.map(
    (w, i) => left + chipW + chipGap + colW.slice(0, i).reduce((a, b) => a + b, 0) + w / 2,
  );
  const laneY: Record<Who, number> = {
    T1: v.pick(272, 234),
    T2: v.pick(352, 304),
  };
  const barH = v.pick(58, 50);
  const barGap = v.pick(8, 4);
  const countY = v.pick(106, 74);
  const sayY = v.pick(192, 150);
  const pillY = v.pick(450, 398);
  const changed = s.fresh.some((k) => {
    const b = s.bars.find((x) => x.key === k);
    return b && b.kind !== "read";
  });
  const overwrote = s.fresh.some((k) => s.bars.find((x) => x.key === k)?.lost) || clashed(s);
  const cpuText =
    s.cpus === 1
      ? ko
        ? "CPU 하나: 한 번에 한 스레드"
        : "One CPU: one thread at a time"
      : ko
        ? "CPU 둘: 두 스레드가 같은 때에"
        : "Two CPUs: both threads at once";
  const pillText = ko
    ? `더하기 ${totalDone(s)} 번, count ${s.count}, 잃음 ${lost(s)}`
    : `${totalDone(s)} increments, count ${s.count}, ${lost(s)} lost`;
  return (
    <>
      <Block
        key="count"
        x={v.cx}
        y={countY}
        w={v.pick(170, 120)}
        h={v.pick(72, 56)}
        tone={overwrote ? "danger" : changed ? "focus" : "idle"}
        lift={changed}
        label={String(s.count)}
        sub="count"
        size={v.pick(30, 24)}
      />
      <Say key="cpus" x={v.cx} y={sayY} text={cpuText} size={v.pick(18, 13)} />
      {WHO.map((w) => (
        <Block
          key={`lane-${w}`}
          x={left + chipW / 2}
          y={laneY[w]}
          w={chipW}
          h={barH}
          depth={v.pick(8, 5)}
          tone={THREAD_TONE[w]}
          lift={s.held[w] !== null}
          label={w}
          sub={s.held[w] === null ? undefined : `eax ${s.held[w]}`}
          size={v.pick(20, 15)}
        />
      ))}
      {s.bars.map((b) => {
        const t = barText(b, ko);
        return (
          <Block
            key={b.key}
            x={colX[b.col]}
            y={laneY[b.who]}
            w={colW[b.col] - barGap}
            h={barH}
            depth={v.pick(6, 4)}
            tone={barTone(b)}
            lift={s.fresh.includes(b.key) && !s.summary}
            label={t.label}
            sub={t.sub}
            mono={false}
            size={v.pick(20, 15)}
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

export function LostUpdateExperimentScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "언제 증가를 잃나: 시간 조각과 CPU 수"
          : "When increments get lost: time slices and CPU count"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: LuState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
