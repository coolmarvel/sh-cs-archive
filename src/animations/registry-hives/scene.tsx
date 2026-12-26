"use client";

// 하이브 (OS-008). 첫 시나리오: 아래가 디스크의 파일, 위가 메모리의 나무다. 파일은 바로 위의 키가 된다.
// 둘째 시나리오: 위에서 준 경로를 실제 자리로 바꾸고, 아래 표에서 그 자리에 붙은 파일을 찾는다.
import {
  Block,
  Board,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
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

function Attach({ s, v, ko }: { s: AttachState; v: StageView; ko: boolean }) {
  const x = (h: Hive) =>
    v.pick([134, 300, 466, 664, 832], [46, 112, 178, 265, 345])[HIVES.indexOf(h)];
  // 좁은 화면에서는 NTUSER.DAT 가 든 두 칸이 조금 더 넓다
  const w = (h: Hive) => v.pick(148, h === "sh" || h === "kim" ? 74 : 60);
  const h = v.pick(70, 50);
  const keyY = v.pick(204, 152);
  const fileY = v.pick(432, 372);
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
    sh: { label: "NTUSER.DAT", sub: v.pick("C:\\Users\\sh", "sh") },
    kim: { label: "NTUSER.DAT", sub: v.pick("C:\\Users\\kim", "kim") },
  };
  const phase = ko
    ? { off: "꺼져 있음", boot: "켜는 중", logon: "sh 가 로그인", load: "관리자가 붙임" }
    : { off: "switched off", boot: "starting", logon: "sh logged on", load: "attached by hand" };
  const zones = [
    { key: "HKLM", from: "SYSTEM", to: "HARDWARE" },
    { key: "HKU", from: "sh", to: "kim" },
  ] as const;
  const pad = v.pick(18, 6);
  const left = x("SYSTEM") - w("SYSTEM") / 2 - pad;
  const right = x("kim") + w("kim") / 2 + pad;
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
      {zones.map((z) => {
        const l = x(z.from) - w(z.from) / 2 - pad;
        const r = x(z.to) + w(z.to) / 2 + pad;
        return (
          <Zone
            key={z.key}
            x={(l + r) / 2}
            y={v.pick(190, 140)}
            w={r - l}
            h={v.pick(170, 136)}
            label={z.key}
            size={v.pick(20, 14)}
            tone="active"
            on={s.phase !== "off"}
          />
        );
      })}
      <Zone
        key="disk"
        x={(left + right) / 2}
        y={v.pick(418, 358)}
        w={right - left}
        h={v.pick(170, 136)}
        label={ko ? "디스크의 파일" : "files on disk"}
        size={v.pick(19, 13.5)}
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
          <Block
            key={`key${hive}${on}`}
            x={x(hive)}
            y={keyY}
            w={w(hive)}
            h={h}
            depth={v.pick(10, 6)}
            size={v.pick(20, 13)}
            label={on ? key[hive].label : undefined}
            sub={on ? key[hive].sub : undefined}
            tone={tone}
            lift={now}
            from={f ? { x: x(hive), y: fileY } : undefined}
          />,
          f ? (
            <Block
              key={`file${hive}`}
              x={x(hive)}
              y={fileY}
              w={w(hive)}
              h={h}
              depth={v.pick(10, 6)}
              size={v.pick(20, 13)}
              label={f.label}
              sub={f.sub}
              tone={alone ? "danger" : "dark"}
              lift={alone}
            />
          ) : (
            <Block key={`file${hive}`} x={x(hive)} y={fileY} w={w(hive)} h={h} tone="ghost" />
          ),
          on && f ? (
            <Wire
              key={`wire${hive}`}
              from={{ x: x(hive), y: fileY - h / 2 - v.pick(14, 10) }}
              to={{ x: x(hive), y: keyY + h / 2 + v.pick(14, 10) }}
              tone={now ? "focus" : "active"}
              active={now}
              dim={!now}
              arrow
            />
          ) : null,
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

export function RegistryHivesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "파일이 레지스트리가 되기까지" : "How files become the registry"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "attach" ? Attach({ s, v, ko }) : Find({ s, v, ko }))}
    </ScenePlayer>
  );
}
