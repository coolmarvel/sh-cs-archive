"use client";

// futex 장면 (레슨 futex). 위 구역은 사용자 공간: 가운데에 futex 낱말(0, 1, 2)과 그 뜻, 양옆에 T1 과 T2. 스레드 아래에는 마지막에
// 한 일(cmpxchg, xchg, 시스템 호출)과 결과를 적는다. 아래 구역은 커널: 기다림 줄의 두 자리와 FUTEX_WAIT, FUTEX_WAKE 호출 횟수.
// 잠든 스레드는 상자째 커널 줄로 내려가고, 사용자 공간의 제자리는 빈 자리로 남는다. 시스템 호출을 부른 단계에는 낱말에서
// 커널 줄로 선이 흐른다(호출은 낱말의 주소를 넘기고, 커널은 그 주소로 줄을 찾는다).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Act, type FutexState, type Who } from "./frames";

const WHO: readonly Who[] = ["T1", "T2"];

function actNote(
  a: Act,
  ko: boolean,
  queued: boolean,
): { say: string; pill: string; tone: Tone; mono: boolean } {
  if (a.kind === "cas")
    return a.ok
      ? { say: "cmpxchg 0 -> 1", pill: ko ? "성공" : "ok", tone: "done", mono: false }
      : {
          say: "cmpxchg 0 -> 1",
          pill: ko ? `실패, 본 값 ${a.saw}` : `failed, saw ${a.saw}`,
          tone: "danger",
          mono: false,
        };
  if (a.kind === "xchg") {
    const got = a.put === 2 && a.old === 0;
    const mustWake = a.put === 0 && a.old > 1;
    return {
      say: `xchg ${a.put}`,
      pill: ko ? `옛 값 ${a.old}` : `old ${a.old}`,
      tone: got ? "done" : mustWake || a.put === 2 ? "focus" : "done",
      mono: false,
    };
  }
  if (a.kind === "wait")
    return a.slept
      ? queued
        ? { say: "FUTEX_WAIT(2)", pill: ko ? "잠듦" : "asleep", tone: "danger", mono: false }
        : // 잠들었다가 깨어났다. 아직 xchg 로 다시 다퉈야 하니 주황
          { say: "FUTEX_WAIT(2)", pill: ko ? "깨어남" : "woken", tone: "focus", mono: false }
      : { say: "FUTEX_WAIT(2)", pill: "EAGAIN", tone: "focus", mono: true };
  return {
    say: "FUTEX_WAKE(1)",
    pill: `= ${a.woke}`,
    tone: a.woke ? "done" : "focus",
    mono: true,
  };
}

const meaning = (w: number, ko: boolean) =>
  w === 0
    ? ko
      ? "0 = 비어 있음"
      : "0 = free"
    : w === 1
      ? ko
        ? "1 = 잠김, 기다림 없음"
        : "1 = locked, no waiters"
      : ko
        ? "2 = 잠김, 기다림 있을 수도"
        : "2 = locked, maybe waiters";

function actors(s: FutexState, v: StageView, ko: boolean) {
  const size = v.pick(22, 15);
  const noteSize = v.pick(16, 12);
  const pillSize = v.pick(15, 12);
  const pillH = pillSize * 1.75;
  const bw = v.pick(84, 52);
  const bh = v.pick(70, 52);
  const userH = v.pick(232, 180);
  const kernelH = v.pick(140, 112);
  const zgap = v.pick(24, 12);
  const zw = v.pick(860, 376);
  const total = userH + zgap + kernelH;
  const top = (v.h - total) / 2;
  const userY = top + userH / 2;
  const kernelY = top + userH + zgap + kernelH / 2;
  // 사용자 공간: 줄 셋 (낱말의 뜻, 상자, 스레드의 한 일과 결과)
  const meanY = top + v.pick(50, 40);
  const by = meanY + v.pick(28, 25) + bh / 2;
  const sayY = by + bh / 2 + v.pick(26, 18);
  const pillY = sayY + noteSize / 2 + v.pick(10, 6) + pillH / 2;
  const dx = v.pick(300, 130);
  const home = (w: Who) => (w === "T1" ? v.cx - dx : v.cx + dx);
  // 커널: 기다림 줄 두 자리와 호출 횟수
  const slotW = bw;
  const slotH = bh;
  const qx = (i: number) => spread(v.cx - v.pick(20, 26), 2, slotW + v.pick(18, 10), i);
  const qy = kernelY + v.pick(12, 10);
  const qLabelX = qx(0) - slotW / 2 - v.pick(20, 10);
  const countX = v.pick(v.cx + 300, v.cx + 132);
  const countGap = pillH + v.pick(10, 6);
  const act = s.turn ? s.last[s.turn] : null;
  const called = act && (act.kind === "wait" || act.kind === "wake") ? act : null;
  const counts = [
    { key: "wait", text: `FUTEX_WAIT ${s.waits}`, on: called?.kind === "wait" },
    { key: "wake", text: `FUTEX_WAKE ${s.wakes}`, on: called?.kind === "wake" },
  ];
  const wordTone: Tone = s.word === 0 ? "idle" : s.word === 1 ? "violet" : "focus";
  const toneOf = (w: Who): Tone =>
    s.queue.includes(w) ? "danger" : s.owner === w ? "active" : "idle";
  const at = (w: Who) => {
    const k = s.queue.indexOf(w);
    return k >= 0 ? { x: qx(k), y: qy } : { x: home(w), y: by };
  };

  return (
    <>
      <Zone
        key="z-user"
        x={v.cx}
        y={userY}
        w={zw}
        h={userH}
        label={ko ? "사용자 공간" : "User space"}
      />
      <Zone
        key="z-kernel"
        x={v.cx}
        y={kernelY}
        w={zw}
        h={kernelH}
        label={ko ? "커널" : "Kernel"}
        tone={s.queue.length ? "danger" : "idle"}
        on={called !== null}
      />
      <Say
        key="q-label"
        x={qLabelX}
        y={qy}
        text={ko ? "기다림 줄" : "Wait queue"}
        size={noteSize}
        anchor="end"
      />
      {[0, 1].map((i) => (
        <Block key={`slot-${i}`} x={qx(i)} y={qy} w={slotW} h={slotH} tone="ghost" />
      ))}
      {counts.map((c, i) => (
        <Pill
          key={`count-${c.key}`}
          x={countX}
          y={qy + (i - 0.5) * countGap}
          text={c.text}
          tone={c.on || s.summary ? "focus" : "idle"}
          size={pillSize}
          mono
        />
      ))}
      {called ? (
        <Wire
          key="call"
          from={{ x: v.cx, y: by + bh / 2 + v.pick(6, 4) }}
          to={{ x: qx(0), y: qy - slotH / 2 - v.pick(10, 8) }}
          active
          arrow
          tone={called.kind === "wait" ? "danger" : "active"}
        />
      ) : null}
      <Block
        key="word"
        x={v.cx}
        y={by}
        w={v.pick(150, 96)}
        h={bh}
        depth={v.pick(12, 8)}
        tone={wordTone}
        lift={act !== null && act.kind !== "wait" && act.kind !== "wake"}
        label={String(s.word)}
        sub={ko ? "futex 낱말" : "futex word"}
        size={v.pick(28, 18)}
      />
      <Say
        key="meaning"
        x={v.cx}
        y={meanY}
        text={meaning(s.word, ko)}
        size={noteSize}
        tone={wordTone === "idle" ? undefined : wordTone}
      />
      {WHO.flatMap((w) => {
        const p = at(w);
        const a = s.last[w];
        const note = a ? actNote(a, ko, s.queue.includes(w)) : null;
        return [
          s.queue.includes(w) ? (
            <Block key={`home-${w}`} x={home(w)} y={by} w={bw} h={bh} tone="ghost" />
          ) : null,
          <Block
            key={`th-${w}`}
            x={p.x}
            y={p.y}
            w={bw}
            h={bh}
            depth={v.pick(12, 8)}
            tone={toneOf(w)}
            lift={s.turn === w}
            label={w}
            size={size}
          />,
          note ? (
            <Say key={`say-${w}`} x={home(w)} y={sayY} text={note.say} size={noteSize} mono />
          ) : null,
          note ? (
            <Pill
              key={`pill-${w}`}
              x={home(w)}
              y={pillY}
              text={note.pill}
              tone={note.tone}
              size={pillSize}
              mono={note.mono}
            />
          ) : null,
        ];
      })}
    </>
  );
}

export function FutexScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "futex: 낱말 하나와 커널의 기다림 줄" : "futex: one word and a kernel wait queue"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: FutexState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
