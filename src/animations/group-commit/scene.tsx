"use client";

// 맨 위가 확정하려는 트랜잭션, 가운데가 메모리의 로그, 아래가 디스크의 로그다.
// 주황은 기다리는 것, 파랑은 지금 내려가는 것, 초록은 디스크에 있는 기록과 답을 받은 쪽이다 (DB-007).
import {
  Block,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type GroupState } from "./frames";

function draw(s: GroupState, v: StageView, ko: boolean) {
  const n = s.txs.length;
  const gap = v.pick(n === 4 ? 212 : 270, n === 4 ? 93 : 122);
  const x = (i: number) => spread(v.cx, n, gap, i);
  const tx = { y: v.pick(126, 92), w: v.pick(176, 84), h: v.pick(80, 56) };
  const zone = { w: v.pick(880, 376), h: v.pick(126, 108) };
  const memory = v.pick(274, 222);
  const disk = v.pick(438, 364);
  const record = { w: v.pick(130, 72), h: v.pick(56, 42) };
  const at = (base: number) => base + v.pick(16, 14);
  const done = s.txs.filter((t) => t.state === "committed").length;
  const text = (t: GroupState["txs"][number]) =>
    t.state === "none"
      ? null
      : t.state === "committed"
        ? ko
          ? "확정"
          : "committed"
        : s.leader === t.who
          ? s.holding
            ? ko
              ? "잠깐 멈춤"
              : "holds on"
            : ko
              ? "내리는 중"
              : "flushing"
          : ko
            ? "기다림"
            : "waiting";
  const tone = (t: GroupState["txs"][number]): Tone =>
    t.state === "committed" ? "done" : s.leader === t.who && !s.holding ? "active" : "focus";
  const inBatch = s.txs.map((t, i) => ({ t, i })).filter(({ t }) => s.batch.includes(t.who));
  const mid = inBatch.length ? (x(inBatch[0].i) + x(inBatch.at(-1)!.i)) / 2 : 0;
  return [
    <Say
      key="count"
      x={v.cx}
      y={v.pick(52, 32)}
      size={v.pick(22, 15)}
      text={ko ? `확정 ${done}, 내린 횟수 ${s.flushes}` : `commits ${done}, flushes ${s.flushes}`}
    />,
    <Zone
      key="memory"
      x={v.cx}
      y={memory}
      {...zone}
      size={v.pick(17, 12)}
      label={ko ? "메모리의 로그" : "the log in memory"}
    />,
    <Zone
      key="disk"
      x={v.cx}
      y={disk}
      {...zone}
      size={v.pick(17, 12)}
      label={ko ? "디스크의 로그" : "the log on disk"}
    />,
    inBatch.length ? (
      <Zone
        key="batch"
        x={mid + v.pick(4, 2)}
        y={at(memory) - v.pick(2, 1)}
        w={(inBatch.length - 1) * gap + record.w + v.pick(34, 14)}
        h={record.h + v.pick(24, 16)}
        tone="active"
        on
      />
    ) : null,
    s.txs.map((t, i) =>
      t.state === "none" ? (
        <Block
          key={`wait-${t.who}`}
          x={x(i)}
          {...tx}
          tone="ghost"
          size={v.pick(24, 17)}
          label={t.who}
        />
      ) : (
        <Block
          key={`tx-${t.who}`}
          x={x(i)}
          {...tx}
          depth={v.pick(11, 7)}
          size={v.pick(26, 18)}
          mono={false}
          tone={tone(t)}
          lift={s.leader === t.who}
          label={t.who}
          sub={text(t)!}
        />
      ),
    ),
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
          tone={t.record === "disk" ? "done" : s.batch.includes(t.who) ? "active" : "focus"}
          label={ko ? `${t.who} 확정` : `${t.who} commit`}
        />
      ),
    ),
    inBatch.length ? (
      <Wire
        key="down"
        from={{ x: mid, y: memory + zone.h / 2 - v.pick(4, 3) }}
        to={{ x: mid, y: disk - zone.h / 2 + v.pick(5, 4) }}
        tone="active"
        active
        arrow
      />
    ) : null,
  ];
}

export function GroupCommitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한 번 내려 여럿을 확정하기" : "One flush for several commits"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
