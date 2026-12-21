"use client";

// 보이는 것과 끼어들지 못하는 것 (OS-011). 위에 이 시나리오가 무엇을 바꿨는지 적은 알약, 그 아래 스레드 카드 둘(줄 번호와 명령,
// 레지스터 r), 맨 아래 가운데에 메모리 카드. 카드와 메모리를 잇는 선은 읽을 때 메모리에서 카드로, 쓸 때 카드에서 메모리로
// 화살표가 간다. 깃발 시나리오는 T2 가 메모리에서 stop 을 읽은 횟수를 알약으로 센다.
import {
  Card,
  Pill,
  ScenePlayer,
  Wire,
  cardHeight,
  type CardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Line, type ThreadView, type VisState } from "./frames";

const TONE: readonly Tone[] = ["active", "teal"];

function lineText(l: Line, ko: boolean): string {
  switch (l.op) {
    case "sleep":
      return ko ? "100 ms 잠자기" : "sleep 100 ms";
    case "set":
      return `${l.name} = ${l.value}`;
    case "load":
      return `${l.reg} = ${l.name}`;
    case "loop":
      return ko ? `r 이 0 이면 ${l.to} 로` : `if r is 0, go to ${l.to}`;
    case "store-inc":
      return `${l.name} = ${l.reg} + 1`;
  }
}

function rowsOf(t: ThreadView, s: VisState, i: number, ko: boolean): CardRow[] {
  const rows: CardRow[] = t.lines.map((l, k) => ({
    name: String(k + 1),
    value: lineText(l, ko),
    mono: l.op !== "sleep" && !(ko && l.op === "loop"),
    tone:
      t.stuck && k === t.done
        ? "danger"
        : k === t.at
          ? "focus"
          : t.sleeping && k === t.done - 1
            ? "idle"
            : k < t.done
              ? "done"
              : undefined,
  }));
  if (t.reg)
    rows.push({
      name: t.reg.name,
      value: t.reg.value === null ? "?" : String(t.reg.value),
      tone: s.read === i ? "focus" : undefined,
    });
  return rows;
}

function title(t: ThreadView, i: number, ko: boolean): string {
  const base = `CPU ${i}: ${t.thread}`;
  if (t.sleeping) return `${base} (${ko ? "잠듦" : "asleep"})`;
  if (t.finished) return `${base} (${ko ? "끝" : "done"})`;
  return base;
}

function modeText(s: VisState, ko: boolean): string {
  if (s.mode === "plain")
    return ko
      ? "컴파일러가 읽기를 반복문 밖으로 옮김"
      : "The compiler moved the load out of the loop";
  if (s.mode === "atomic")
    return ko
      ? "원자적 읽기와 쓰기: 돌 때마다 메모리를 읽음"
      : "Atomic load and store: read on every pass";
  return ko ? "원자적 읽기 한 번, 원자적 쓰기 한 번" : "One atomic load, then one atomic store";
}

function verdictText(s: VisState, ko: boolean): string {
  if (s.verdict === "forever") return ko ? "1 초 뒤에도 멈추지 않음" : "Still running 1 s later";
  if (s.verdict === "stopped") return ko ? "0.13 ms 안에 멈춤" : "Stopped within 0.13 ms";
  return ko ? "count = 1, 증가 하나를 잃음" : "count = 1: one increment lost";
}

function actors(s: VisState, v: StageView, ko: boolean) {
  const size = v.pick(18, 13);
  const pillSize = v.pick(17, 12.5);
  const pillH = pillSize * 1.75;
  const cardW = v.pick(270, 172);
  const cardDx = v.pick(235, 96);
  const memW = v.pick(200, 140);
  const gTop = v.pick(26, 16);
  const gMid = v.pick(60, 46);
  const gB = v.pick(22, 14);
  const gV = v.pick(12, 8);
  const flag = s.loads !== null;
  const cardH = cardHeight(3, size, true);
  const memH = cardHeight(1, size, true);
  const total = pillH + gTop + cardH + gMid + memH + gB + pillH + (flag ? gV + pillH : 0);
  const top = (v.h - total) / 2;
  const modeY = top + pillH / 2;
  const cardY = top + pillH + gTop + cardH / 2;
  const memY = cardY + cardH / 2 + gMid + memH / 2;
  const loadsY = memY + memH / 2 + gB + pillH / 2;
  const verdictY = flag ? loadsY + pillH + gV : loadsY;
  const xs = [v.cx - cardDx, v.cx + cardDx];

  return (
    <>
      <Pill key="mode" x={v.cx} y={modeY} text={modeText(s, ko)} tone="violet" size={pillSize} />
      {s.threads.map((_, i) => {
        const side = i === 0 ? -1 : 1;
        const cardEnd = { x: xs[i], y: cardY + cardH / 2 + 2 };
        const memEnd = { x: v.cx + side * (memW / 2 + 2), y: memY };
        const corner = [{ x: xs[i], y: memY }];
        const reading = s.read === i;
        const writing = s.wrote === i;
        return (
          <Wire
            key={`link-${i}`}
            from={reading ? memEnd : cardEnd}
            bend={corner}
            to={reading ? cardEnd : memEnd}
            tone={reading ? "focus" : writing ? TONE[i] : "idle"}
            active={reading || writing}
            arrow={reading || writing}
          />
        );
      })}
      {s.threads.map((t, i) => (
        <Card
          key={`thread-${i}`}
          x={xs[i]}
          y={cardY}
          w={cardW}
          size={size}
          depth={v.pick(12, 6)}
          tone={TONE[i]}
          title={title(t, i, ko)}
          rows={rowsOf(t, s, i, ko)}
        />
      ))}
      <Card
        key="memory"
        x={v.cx}
        y={memY}
        w={memW}
        size={size}
        depth={v.pick(12, 6)}
        tone="dark"
        title={ko ? "메모리" : "Memory"}
        rows={s.memory.map((p) => ({
          name: p.name,
          value: String(p.value),
          tone: s.changed.includes(p.name) || s.read !== null ? "focus" : undefined,
        }))}
      />
      {flag ? (
        <Pill
          key="loads"
          x={v.cx}
          y={loadsY}
          text={ko ? `stop 을 읽은 횟수 ${s.loads}` : `Loads of stop: ${s.loads}`}
          tone={s.threads[1].stuck ? "danger" : "active"}
          size={pillSize}
        />
      ) : null}
      {s.verdict ? (
        <Pill
          key="verdict"
          x={v.cx}
          y={verdictY}
          text={verdictText(s, ko)}
          tone={s.verdict === "stopped" ? "done" : "danger"}
          size={pillSize}
        />
      ) : null}
    </>
  );
}

export function VisibilityAndAtomicityScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "보이는 것과 끼어들지 못하는 것" : "Visible is not indivisible"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: VisState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
