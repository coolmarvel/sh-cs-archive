"use client";

// 32비트 보기와 64비트 보기 (OS-008). 첫 시나리오: 맨 위가 모두가 대는 이름, 왼쪽이 프로그램, 오른쪽이 실제 자리다.
// 가운데의 리디렉터는 32비트 보기로 여는 길에만 끼어든다. 둘째 시나리오는 이름마다 32비트 프로그램이 닿는 곳을 적은 표다.
import {
  Block,
  Board,
  Cross,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  NAME,
  NAMES,
  REAL,
  describe,
  found,
  isSplit,
  resolve,
  scenarios,
  type Bits,
  type FindState,
  type SplitState,
} from "./frames";

const VIEWS: readonly Bits[] = [32, 64];
const DATA = "Dir = C:\\App";

function Find({ s, v, ko }: { s: FindState; v: StageView; ko: boolean }) {
  const good = found(s);
  const read = s.act === "read";
  const moved = s.act !== "ask" && s.view === 32;
  const name = { y: v.pick(76, 48), w: v.pick(440, 300), h: v.pick(58, 46) };
  // 넓은 화면은 왼쪽에서 오른쪽으로, 좁은 화면은 위에서 아래로 간다
  const program: Record<Bits, { x: number; y: number }> = {
    32: v.pick({ x: 138, y: 232 }, { x: 100, y: 146 }),
    64: v.pick({ x: 138, y: 408 }, { x: 292, y: 146 }),
  };
  const place: Record<Bits, { x: number; y: number }> = {
    32: v.pick({ x: 742, y: 232 }, { x: 100, y: 396 }),
    64: v.pick({ x: 742, y: 408 }, { x: 292, y: 396 }),
  };
  const turn = v.pick({ x: 416, y: 232 }, { x: 100, y: 270 });
  const box = { w: v.pick(208, 172), h: v.pick(84, 62) };
  const key = { w: v.pick(350, 172), h: v.pick(84, 66) };
  const mid = { w: v.pick(176, 164), h: v.pick(76, 56) };
  const who: Record<Bits, { label: string; sub: string }> = ko
    ? {
        32: { label: "32비트 프로그램", sub: "설치 프로그램" },
        64: { label: "64비트 도구", sub: s.who === 64 && s.view === 32 ? "/reg:32" : "reg query" },
      }
    : {
        32: { label: "32-bit program", sub: "the setup" },
        64: { label: "64-bit tool", sub: s.who === 64 && s.view === 32 ? "/reg:32" : "reg query" },
      };
  const reach = s.act !== "ask";
  const tone: Tone = reach ? (good ? "done" : "danger") : "focus";
  const target = place[s.view];
  const start = s.who ? program[s.who] : program[32];
  const gap = v.pick(18, 12);
  // 리디렉터로 들어가는 선: 32비트는 곧게, 64비트 도구가 32비트 보기를 고르면 비스듬히
  const into = v.narrow
    ? {
        from: { x: start.x, y: start.y + box.h / 2 + gap },
        to:
          s.who === 64
            ? { x: turn.x + mid.w / 2 + 16, y: turn.y }
            : { x: turn.x, y: turn.y - mid.h / 2 - 12 },
      }
    : {
        from: { x: start.x + box.w / 2 + gap, y: start.y },
        to:
          s.who === 64
            ? { x: turn.x - 30, y: turn.y + mid.h / 2 + 16 }
            : { x: turn.x - mid.w / 2 - 12, y: turn.y },
      };
  const out = v.narrow
    ? {
        from: { x: turn.x, y: turn.y + mid.h / 2 + 12 },
        to: { x: target.x, y: target.y - key.h / 2 - 14 },
      }
    : {
        from: { x: turn.x + mid.w / 2 + 20, y: turn.y },
        to: { x: target.x - key.w / 2 - 12, y: target.y },
      };
  const straight = v.narrow
    ? {
        from: { x: start.x, y: start.y + box.h / 2 + gap },
        to: { x: target.x, y: target.y - key.h / 2 - 14 },
      }
    : {
        from: { x: start.x + box.w / 2 + gap, y: start.y },
        to: { x: target.x - key.w / 2 - 12, y: target.y },
      };
  return (
    <>
      <Block
        key="name"
        x={v.cx}
        y={name.y}
        w={name.w}
        h={name.h}
        size={v.pick(24, 17)}
        label={NAME}
        tone="focus"
        lift={s.act === "ask"}
      />
      {VIEWS.map((bits) => (
        <Block
          key={`program${bits}`}
          x={program[bits].x}
          y={program[bits].y}
          w={box.w}
          h={box.h}
          size={v.pick(20, 15)}
          mono={false}
          label={who[bits].label}
          sub={who[bits].sub}
          tone={s.who === bits ? "active" : "idle"}
          lift={s.who === bits}
          dim={s.who !== bits}
        />
      ))}
      <Block
        key="turn"
        x={turn.x}
        y={turn.y}
        w={mid.w}
        h={mid.h}
        size={v.pick(20, 15)}
        mono={false}
        label={ko ? "리디렉터" : "redirector"}
        sub={ko ? "윈도우의 일부" : "part of Windows"}
        tone={moved ? "violet" : "idle"}
        dim={!moved}
      />
      {VIEWS.map((view) => {
        const p = place[view];
        const here = s.written.includes(REAL[view]);
        const on = reach && s.view === view;
        const short = view === 32 ? "WOW6432Node\\App" : "SOFTWARE\\App";
        return (
          <Block
            key={`place${view}`}
            x={p.x}
            y={p.y}
            w={key.w}
            h={key.h}
            size={v.pick(20, 15)}
            label={v.narrow ? short : REAL[view]}
            sub={here ? DATA : on ? (ko ? "값이 없다" : "no value") : `(${view}-bit)`}
            tone={on ? tone : here ? "done" : "dark"}
            lift={on}
            dim={!on && !here}
          />
        );
      })}
      {reach && moved ? (
        <>
          <Wire key="into" {...into} tone="violet" active arrow />
          <Wire key="out" {...out} tone={tone} active arrow />
        </>
      ) : null}
      {reach && !moved ? <Wire key="straight" {...straight} tone={tone} active arrow /> : null}
      {read && !good ? (
        <Cross
          key="none"
          x={target.x + key.w / 2 - v.pick(4, 2)}
          y={target.y - key.h / 2 + v.pick(2, 0)}
          r={v.pick(16, 11)}
        />
      ) : null}
    </>
  );
}

function Split({ s, v, ko }: { s: SplitState; v: StageView; ko: boolean }) {
  // 좁은 화면에서는 두 번 나오는 앞부분을 줄인다
  const short = (path: string) =>
    v.narrow ? path.replace("HKLM\\SOFTWARE\\Classes", "HKLM\\...\\Classes") : path;
  const reached = (path: string) => {
    if (!isSplit(path)) return ko ? "같은 자리" : "the same place";
    const real = resolve(path, 32);
    return v.narrow ? `...\\${real.slice(real.indexOf("WOW6432Node"))}` : real;
  };
  return (
    <Board
      key="names"
      x={v.pick(v.cx, 196)}
      y={v.pick(264, 226)}
      size={v.pick(21, 14)}
      slots={NAMES.length}
      cols={[
        { label: ko ? "여는 이름" : "name", w: v.pick(374, 178) },
        {
          label: ko ? "32비트 프로그램이 닿는 곳" : "where a 32-bit program lands",
          w: v.pick(500, 194),
        },
      ]}
      rows={NAMES.slice(0, s.shown).map((path, i) => ({
        key: path,
        cells: [short(path), reached(path)],
        tone: isSplit(path) ? "violet" : "done",
        lift: i === s.shown - 1,
      }))}
    />
  );
}

export function RegistryViewsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 이름, 다른 자리" : "One name, two places"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "find" ? Find({ s, v, ko }) : Split({ s, v, ko }))}
    </ScenePlayer>
  );
}
