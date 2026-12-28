"use client";

// 우선순위 큐 (DSA-004). 위는 기다리는 줄, 아래는 부른 차례다. 주황이 다음에 부를 사람, 보라가 방금 온 사람, 초록이 부른 사람.
import { Block, Pointer, Say, ScenePlayer, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Person, type QueueState } from "./frames";

const SLOTS = 5;

function draw(s: QueueState, v: StageView, ko: boolean) {
  const step = v.pick(140, 74);
  const box = { w: v.pick(116, 64), h: v.pick(82, 58) };
  const waitY = v.pick(196, 162);
  const callY = v.pick(392, 338);
  const x = (i: number) => spread(v.cx, SLOTS, step, i);
  const came = (p: Person) =>
    s.order ? (ko ? `${p.came}째로 옴` : `came ${["1st", "2nd", "3rd"][p.came - 1]}`) : undefined;
  const row = (y: number, text: string) => (
    <Say
      key={`row${y}`}
      x={v.cx}
      y={y - box.h / 2 - v.pick(56, 44)}
      size={v.pick(19, 14)}
      text={text}
      dim
    />
  );
  const marked = s.waiting.findIndex((p) => p.id === (s.next ?? s.fresh));
  return (
    <>
      {row(waitY, ko ? "기다리는 사람" : "waiting")}
      {row(callY + v.pick(24, 18), ko ? "부른 차례" : "called, in this order")}
      {Array.from({ length: SLOTS - s.waiting.length }, (_, k) => (
        <Block
          key={`w${s.waiting.length + k}`}
          x={x(s.waiting.length + k)}
          y={waitY}
          {...box}
          depth={0}
          tone="ghost"
        />
      ))}
      {Array.from({ length: SLOTS - s.called.length }, (_, k) => (
        <Block
          key={`c${s.called.length + k}`}
          x={x(s.called.length + k)}
          y={callY}
          {...box}
          depth={0}
          tone="ghost"
        />
      ))}
      {marked >= 0 ? (
        <Pointer
          key="mark"
          x={x(marked)}
          y={waitY + box.h / 2 + v.pick(12, 9)}
          side="below"
          label={s.next ? (ko ? "다음" : "next") : ko ? "방금 왔다" : "just came"}
          size={v.pick(18, 13)}
          mono={false}
          tone={s.next ? "focus" : "violet"}
        />
      ) : null}
      {[...s.waiting, ...s.called].map((p) => {
        const at = s.waiting.indexOf(p);
        const done = at < 0;
        return (
          <Block
            key={p.id}
            x={x(done ? s.called.indexOf(p) : at)}
            y={done ? callY : waitY}
            {...box}
            from={{ x: x(SLOTS), y: waitY }}
            depth={v.pick(10, 6)}
            size={v.pick(32, 22)}
            label={p.label}
            sub={came(p)}
            tone={done ? "done" : p.id === s.next ? "focus" : p.id === s.fresh ? "violet" : "idle"}
            lift={p.id === s.next || p.id === s.fresh}
          />
        );
      })}
    </>
  );
}

export function PriorityQueueScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 사람들, 다른 줄" : "The same people in different lines"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
