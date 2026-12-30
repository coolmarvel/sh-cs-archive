"use client";

// 하이브 (OS-008). 첫 시나리오: 아래가 디스크의 파일, 위가 메모리의 나무다. 파일은 바로 위의 키가 된다.
// 둘째 시나리오: 위에서 준 경로를 실제 자리로 바꾸고, 아래 표에서 그 자리에 붙은 파일을 찾는다.
import {
  Block,
  Board,
  Pill,
  Wire,
  Zone,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  HIVES,
  IN_MEMORY,
  MOUNTS,
  describe,
  hiveOf,
  real,
  scenarios,
  type AttachState,
  type FindState,
  type Hive,
} from "./frames";

/** 넓은 화면은 파일이 아래, 열쇠가 위이고 좁은 화면은 파일이 왼쪽, 열쇠가 오른쪽이다 */
function hiveSpots(v: StageView) {
  const at = (h: Hive) =>
    v.pick([134, 300, 466, 664, 832], [122, 176, 230, 328, 382])[HIVES.indexOf(h)];
  const box = { w: 148, h: v.pick(70, 46) };
  const key = (h: Hive): Point => v.pick({ x: at(h), y: 204 }, { x: 304, y: at(h) });
  const file = (h: Hive): Point => v.pick({ x: at(h), y: 432 }, { x: 96, y: at(h) });
  /** 두 칸 사이를 모두 담는 구역. 위에는 이름이 들어간다 */
  const around = (a: Point, b: Point) => {
    const [side, top, foot] = v.pick([18, 64, 36], [10, 31, 9]);
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y + foot - top) / 2,
      w: b.x - a.x + box.w + side * 2,
      h: b.y - a.y + box.h + top + foot,
    };
  };
  return { box, key, file, around };
}

function Attach({ s, v, ko }: { s: AttachState; v: StageView; ko: boolean }) {
  const { box, key: keyAt, file: fileAt, around } = hiveSpots(v);
  const key: Record<Hive, { label: string; sub?: string }> = {
    SYSTEM: { label: "SYSTEM" },
    SOFTWARE: { label: "SOFTWARE" },
    HARDWARE: { label: "HARDWARE" },
    sh: { label: "...-1001", sub: "sh" },
    kim: { label: "kim", sub: s.phase === "load" ? "reg load" : undefined },
  };
  const file: Record<Hive, { label: string; sub: string } | null> = {
    SYSTEM: { label: "SYSTEM", sub: "config" },
    SOFTWARE: { label: "SOFTWARE", sub: "config" },
    HARDWARE: null,
    sh: { label: "NTUSER.DAT", sub: "C:\\Users\\sh" },
    kim: { label: "NTUSER.DAT", sub: "C:\\Users\\kim" },
  };
  const phase = ko
    ? { off: "꺼져 있음", boot: "켜는 중", logon: "sh 가 로그인", load: "관리자가 붙임" }
    : { off: "switched off", boot: "starting", logon: "sh logged on", load: "attached by hand" };
  const zones = [
    { key: "HKLM", from: "SYSTEM", to: "HARDWARE" },
    { key: "HKU", from: "sh", to: "kim" },
  ] as const;
  return (
    <>
      <Pill
        key="phase"
        x={v.cx}
        y={v.pick(66, 38)}
        text={phase[s.phase]}
        size={v.pick(20, 14)}
        tone={s.phase === "off" ? "idle" : s.phase === "load" ? "focus" : "done"}
      />
      {zones.map((z) => (
        <Zone
          key={z.key}
          {...around(keyAt(z.from), keyAt(z.to))}
          label={z.key}
          size={v.pick(20, 14)}
          tone="active"
          on={s.phase !== "off"}
        />
      ))}
      <Zone
        key="disk"
        {...around(fileAt("SYSTEM"), fileAt("kim"))}
        label={ko ? "디스크의 파일" : "files on disk"}
        size={v.pick(20, 14)}
      />
      {HIVES.map((hive) => {
        const on = s.attached.includes(hive);
        const now = s.now.includes(hive);
        const f = file[hive];
        const memory = IN_MEMORY.includes(hive);
        const tone: Tone = !on ? "ghost" : now ? "focus" : memory ? "violet" : "active";
        // 이 단계의 주인공이 아닌 파일은 그대로 두고, 붙지 않은 kim 의 파일만 짚는다
        const alone = hive === "kim" && s.phase === "logon" && s.now.length === 0;
        return [
          on && f ? (
            <Wire
              key={`wire${hive}`}
              from={fileAt(hive)}
              to={keyAt(hive)}
              tone={now ? "focus" : "active"}
              active={now}
              dim={!now}
              arrow
            />
          ) : null,
          <Block
            key={`key${hive}${on}`}
            {...keyAt(hive)}
            {...box}
            size={v.pick(20, 15)}
            label={on ? key[hive].label : undefined}
            sub={on ? key[hive].sub : undefined}
            tone={tone}
            lift={now}
            from={f ? fileAt(hive) : undefined}
          />,
          <Block
            key={`file${hive}`}
            {...fileAt(hive)}
            {...box}
            size={v.pick(20, 15)}
            {...f}
            tone={!f ? "ghost" : alone ? "danger" : "dark"}
            lift={alone}
          />,
        ];
      })}
    </>
  );
}

function Find({ s, v, ko }: { s: FindState; v: StageView; ko: boolean }) {
  const mount = hiveOf(s.path)!;
  const path = real(s.path);
  const renamed = path !== s.path;
  const row = { w: v.pick(700, 366), h: v.pick(56, 42) };
  return (
    <>
      <Block
        key={`ask${s.path}`}
        x={v.cx}
        y={v.pick(76, 48)}
        w={row.w}
        h={row.h}
        size={v.pick(22, 14)}
        label={s.path}
        tone="focus"
        lift
      />
      <Wire
        key="turn"
        from={{ x: v.cx, y: v.pick(114, 78) }}
        to={{ x: v.cx, y: v.pick(142, 102) }}
        tone={renamed ? "violet" : "idle"}
        active
        arrow
      />
      <Block
        key={`real${path}`}
        x={v.cx}
        y={v.pick(186, 134)}
        w={row.w}
        h={row.h}
        size={v.pick(22, 14)}
        label={path}
        tone={renamed ? "violet" : "active"}
      />
      <Board
        key="hives"
        x={v.cx}
        y={v.pick(376, 318)}
        size={v.pick(21, 13.5)}
        cols={[
          { label: ko ? "하이브가 붙은 자리" : "where the hive is attached", w: v.pick(400, 176) },
          { label: ko ? "파일" : "file", w: v.pick(420, 194) },
        ]}
        rows={MOUNTS.map((m) => ({
          key: m.at,
          cells: [
            v.narrow ? m.at.replace("S-1-5-21-", "") : m.at,
            m.file
              ? v.narrow
                ? m.file.replace(/^(Users|System32)\\/, "")
                : `C:\\${m.file.replace(/^System32/, "Windows\\System32")}`
              : ko
                ? "없음 (메모리)"
                : "none (memory)",
          ],
          tone: m === mount ? (m.file ? "done" : "danger") : "dark",
          lift: m === mount,
          dim: m !== mount,
        }))}
      />
    </>
  );
}

export default scene(
  { ko: "파일이 레지스트리가 되기까지", en: "How files become the registry" },
  { scenarios, describe },
  (s, v, ko) => (s.kind === "attach" ? Attach({ s, v, ko }) : Find({ s, v, ko })),
);
