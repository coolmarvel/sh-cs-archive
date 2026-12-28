"use client";

// 맨 위가 확정하는 트랜잭션, 가운데가 메모리, 아래가 디스크다. 셋째 그림은 운영체제의 메모리와 저장 장치다.
// 주황은 메모리에만 있는 것과 기다리는 쪽, 초록은 디스크에 있는 것과 답을 받은 쪽, 빨강은 잃었거나 어긋난 것이다 (DB-007).
import {
  Block,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  scenarios,
  type AnswerState,
  type CommitState,
  type NoFlushState,
} from "./frames";

function drawAnswer(s: AnswerState, v: StageView, ko: boolean) {
  const n = s.txs.length;
  const gap = v.pick(n === 4 ? 212 : 330, n === 4 ? 93 : 170);
  const x = (i: number) => spread(v.cx, n, gap, i);
  const tx = { y: v.pick(92, 72), w: v.pick(182, 84), h: v.pick(88, 64) };
  const zone = { w: v.pick(880, 376), h: v.pick(140, 116) };
  const memory = v.pick(248, 206);
  const disk = v.pick(420, 354);
  const record = { w: v.pick(130, 74), h: v.pick(58, 44) };
  const at = (base: number) => base + v.pick(16, 14);
  const look: Record<AnswerState["txs"][number]["state"], { tone: Tone; text: string }> = {
    none: { tone: "ghost", text: "" },
    waits: { tone: "focus", text: ko ? "답을 기다림" : "waiting" },
    told: { tone: "done", text: ko ? "답을 받음" : "confirmed" },
    silent: { tone: "idle", text: ko ? "답을 못 받음" : "no answer" },
    betrayed: { tone: "danger", text: ko ? "사라짐" : "lost" },
  };
  return [
    <Zone
      key="memory"
      x={v.cx}
      y={memory}
      {...zone}
      size={v.pick(18, 12)}
      on={!s.alive}
      tone={s.alive ? undefined : "danger"}
      label={`${ko ? "메모리의 로그" : "the log in memory"}${s.alive ? "" : ko ? ": 꺼짐" : ": off"}`}
    />,
    <Zone
      key="disk"
      x={v.cx}
      y={disk}
      {...zone}
      size={v.pick(18, 12)}
      label={ko ? "디스크의 로그" : "the log on disk"}
    />,
    s.txs.map((t, i) => (
      <Block
        key={t.state === "none" ? `wait-${t.who}` : `tx-${t.who}`}
        x={x(i)}
        {...tx}
        depth={v.pick(11, 7)}
        size={v.pick(26, 18)}
        mono={false}
        tone={look[t.state].tone}
        lift={s.look.includes(t.who)}
        label={t.who}
        sub={look[t.state].text || undefined}
      />
    )),
    s.txs.map((t, i) =>
      t.record === "none" ? null : (
        <Block
          key={`record-${t.who}`}
          x={x(i)}
          y={t.record === "disk" ? at(disk) : at(memory)}
          {...record}
          depth={v.pick(9, 6)}
          size={v.pick(20, 13)}
          mono={false}
          tone={t.record === "disk" ? "done" : "focus"}
          lift={s.look.includes(t.who)}
          label={ko ? `${t.who} 확정` : `${t.who} commit`}
        />
      ),
    ),
    s.txs.map((t, i) =>
      s.flushed.includes(t.who) ? (
        <Wire
          key={`down-${t.who}`}
          from={{ x: x(i), y: memory + zone.h / 2 - v.pick(4, 3) }}
          to={{ x: x(i), y: disk - zone.h / 2 + v.pick(5, 4) }}
          tone="active"
          active
          arrow
        />
      ) : null,
    ),
  ];
}

function drawNoFlush(s: NoFlushState, v: StageView, ko: boolean) {
  const zone = { w: v.pick(880, 376), h: v.pick(200, 180) };
  const system = v.pick(148, 118);
  const disk = v.pick(392, 342);
  const box = { w: v.pick(190, 104), h: v.pick(88, 62) };
  const x = (i: number) => spread(v.cx, 3, v.pick(270, 122), i);
  const items = [
    { key: "log", name: ko ? "로그" : "log" },
    { key: "A", name: ko ? "페이지 A" : "page A" },
    { key: "B", name: ko ? "페이지 B" : "page B" },
  ] as const;
  const rows = [
    { key: "system", y: system, has: s.system },
    { key: "disk", y: disk, has: s.disk },
  ] as const;
  return [
    <Zone
      key="system"
      x={v.cx}
      y={system}
      {...zone}
      size={v.pick(18, 13)}
      on={!s.alive}
      tone={s.alive ? undefined : "danger"}
      label={`${ko ? "운영체제의 메모리" : "operating system memory"}${s.alive ? "" : ko ? ": 꺼짐" : ": off"}`}
    />,
    <Zone
      key="device"
      x={v.cx}
      y={disk}
      {...zone}
      size={v.pick(18, 13)}
      label={ko ? "저장 장치" : "storage device"}
    />,
    rows.flatMap((row) =>
      items.map((item, i) => {
        const value = row.has[item.key];
        const onDisk = row.key === "disk";
        const tone: Tone = onDisk
          ? s.broken
            ? "danger"
            : value === "100"
              ? "idle"
              : "done"
          : s.disk[item.key] === value
            ? "idle"
            : "focus";
        return value === null ? (
          <Block
            key={`none-${row.key}-${item.key}`}
            x={x(i)}
            y={row.y + v.pick(18, 14)}
            {...box}
            tone="ghost"
            mono={false}
            size={v.pick(18, 13)}
            label={item.key === "log" ? (ko ? "로그 없음" : "no log") : ko ? "비었음" : "empty"}
          />
        ) : (
          <Block
            key={`${row.key}-${item.key}`}
            x={x(i)}
            y={row.y + v.pick(18, 14)}
            {...box}
            depth={v.pick(12, 7)}
            size={v.pick(26, 16)}
            mono={item.key !== "log"}
            tone={tone}
            lift={(onDisk && s.saved === item.key) || (onDisk && s.broken)}
            label={value}
            sub={item.name}
          />
        );
      }),
    ),
    s.saved ? (
      <Wire
        key="save"
        from={{
          x: x(items.findIndex((i) => i.key === s.saved)),
          y: system + zone.h / 2 - v.pick(24, 24),
        }}
        to={{
          x: x(items.findIndex((i) => i.key === s.saved)),
          y: disk - zone.h / 2 + v.pick(50, 34),
        }}
        tone="active"
        active
        arrow
      />
    ) : null,
  ];
}

export function AsynchronousCommitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "답을 언제 하나" : "When the answer comes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CommitState, v) => (s.kind === "answer" ? drawAnswer(s, v, ko) : drawNoFlush(s, v, ko))}
    </ScenePlayer>
  );
}
