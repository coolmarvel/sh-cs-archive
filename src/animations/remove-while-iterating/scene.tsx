"use client";

// 훑으면서 빼기 (DSA-010). 아래 이름표는 지금 보는 번호, 위 이름표는 남길 것을 적을 번호다.
// 파랑은 지금 보는 값, 초록은 남긴 값, 빨강은 빼는 값, 주황은 보지 않고 건너뛴 값이다.
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { START, TARGET, describe, scenarios, type Item, type SweepState } from "./frames";

function draw(s: SweepState, v: StageView, ko: boolean) {
  const gap = v.pick(122, 61);
  const cell = { w: gap - v.pick(8, 5), h: v.pick(100, 62) };
  // 뺀 값과 적기 이름표가 없는 시나리오는 위가 비므로 그만큼 올려 가운데에 둔다
  const up = { front: v.pick(86, 70), back: v.pick(14, 10), copy: v.pick(52, 44) }[s.way];
  const y = v.pick(274, 230) - up;
  const x = (i: number) => spread(v.cx, START.length, gap, i);
  const toneOf = (id: string, i: number): Tone => {
    if (s.removed === id) return "danger";
    if (s.skipped.includes(id)) return "focus";
    if (s.done) return "done";
    // 뒤에서부터 뺄 때 빈자리로 당겨져 온 것은 이미 본 값이다
    if (s.read === i) return s.way === "back" && s.removed ? "done" : "active";
    if (s.way === "copy") return i < (s.write ?? 0) ? "done" : "idle";
    if (s.way === "back") return s.read !== null && i > s.read ? "done" : "idle";
    return s.read === null || i < s.read ? "done" : "idle";
  };
  // 옮겨 적은 자리와 읽는 자리 사이에 남은 옛 값은 흐리게 그린다
  const stale = (i: number) =>
    s.way === "copy" && !s.done && i >= (s.write ?? 0) && s.read !== null && i < s.read;
  // 막 건너뛴 값과, 다 훑고도 남은 8 을 들어 올린다
  const raised = (it: Item) =>
    s.done ? it.value === TARGET : !s.removed && s.skipped.at(-1) === it.id;
  const gone = s.removed && !s.items.some((it) => it.id === s.removed) ? s.removed : null;
  const goneItem = START.find((it) => it.id === gone);
  return (
    <>
      {START.map((_, i) => (
        <Say
          key={`no${i}`}
          x={x(i)}
          y={y + cell.h / 2 + v.pick(28, 20)}
          size={v.pick(18, 13)}
          mono
          text={String(i)}
          dim
        />
      ))}
      {START.map((_, i) => (
        <Block key={`slot${i}`} x={x(i)} y={y} {...cell} depth={0} tone="ghost" />
      ))}
      {s.items.map((it, i) => {
        const copied = it.id.endsWith("c");
        const source = START.findIndex((o) => `${o.id}c` === it.id);
        return (
          <Block
            key={it.id}
            x={x(i)}
            y={y}
            {...cell}
            depth={v.pick(10, 6)}
            size={v.pick(32, 21)}
            label={String(it.value)}
            from={copied ? { x: x(source), y } : undefined}
            tone={toneOf(it.id, i)}
            lift={s.read === i || raised(it)}
            dim={stale(i)}
          />
        );
      })}
      {goneItem && s.read !== null ? (
        <Block
          key={`gone${goneItem.id}`}
          x={x(s.read)}
          y={v.pick(112, 96) - up}
          w={cell.w * 0.8}
          h={cell.h * 0.72}
          depth={v.pick(8, 5)}
          size={v.pick(26, 17)}
          label={String(goneItem.value)}
          from={{ x: x(s.read), y }}
          tone="danger"
        />
      ) : null}
      {s.write !== null ? (
        <Pointer
          key="write"
          x={x(s.write)}
          y={y - cell.h / 2 - v.pick(26, 18)}
          side="above"
          label={ko ? "적기" : "write"}
          mono={false}
          size={v.pick(20, 14)}
          tone="violet"
        />
      ) : null}
      {s.read !== null ? (
        <Pointer
          key="read"
          x={x(s.read)}
          y={y + cell.h / 2 + v.pick(46, 34)}
          label={s.way === "copy" ? (ko ? "읽기" : "read") : ko ? "지금" : "now"}
          mono={false}
          size={v.pick(20, 14)}
          tone="active"
        />
      ) : null}
      <Pill
        key="moves"
        x={v.cx}
        y={v.pick(480, 396) - up}
        text={ko ? `옮기기 ${s.moves}번` : `${s.moves} ${s.moves === 1 ? "move" : "moves"}`}
        size={v.pick(22, 15)}
        tone={s.moves ? "focus" : "idle"}
      />
    </>
  );
}

export function RemoveWhileIteratingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "훑으면서 8 을 모두 빼는 세 가지 방법" : "Three ways to remove every 8 in one sweep"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
