"use client";

// 쓴 차례와 보이는 차례 (OS-011). 위에 CPU 카드 둘(스레드가 실행할 명령과 읽은 값을 담는 레지스터), 그 아래 CPU 마다 저장 버퍼,
// 맨 아래 가운데에 메모리 카드. 쓰기는 카드에서 버퍼로 들어가고, 버퍼가 빠질 때 선을 따라 메모리로 간다. 넓은 화면에서는 읽기가
// 버퍼를 거치지 않고 메모리에서 카드로 곧장 오는 선을 그린다. 잠금 시나리오는 풀기에서 다음 잠그기로 가는 보라 선을 더한다.
import {
  Block,
  Card,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  cardHeight,
  type CardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type CpuView, type MoState } from "./frames";

const CPU_TONE: readonly Tone[] = ["active", "teal"];

function rowsOf(c: CpuView, s: MoState, i: number): CardRow[] {
  const rows: CardRow[] = c.lines.map((line, k) => ({
    name: String(k + 1),
    value: line,
    tone:
      k === c.at ? "focus" : c.waiting && k === c.done ? "danger" : k < c.done ? "done" : undefined,
  }));
  if (c.reg)
    rows.push({
      name: c.reg.name,
      value: c.reg.value === null ? "?" : String(c.reg.value),
      tone: s.read?.cpu === i ? "focus" : undefined,
    });
  return rows;
}

function actors(s: MoState, v: StageView, ko: boolean) {
  const size = v.pick(18, 13);
  const cardW = v.pick(270, 172);
  const cardDx = v.pick(235, 96);
  const bufW = v.pick(200, 150);
  const bufH = v.pick(84, 62);
  const memW = v.pick(240, 150);
  const pillSize = v.pick(17, 12.5);
  const pillH = pillSize * 1.75;
  const g1 = v.pick(30, 20);
  const g2 = v.pick(18, 12);
  const g3 = v.pick(18, 12);
  const rowsN = Math.max(...s.cpus.map((c) => c.lines.length + (c.reg ? 1 : 0)));
  const cardH = cardHeight(rowsN, size, true);
  const memH = cardHeight(s.memory.length, size, true);
  const total = cardH + g1 + bufH + g2 + memH + g3 + pillH;
  const top = (v.h - total) / 2;
  const cardY = top + cardH / 2;
  const bufY = top + cardH + g1 + bufH / 2;
  const memY = bufY + bufH / 2 + g2 + memH / 2;
  const pillY = memY + memH / 2 + g3 + pillH / 2;
  const xs = [v.cx - cardDx, v.cx + cardDx];
  // 카드 안 줄의 높이 (Card 와 같은 셈)
  const rowY = (k: number) =>
    cardY - cardH / 2 + size * 0.45 + size * 1.5 + (k + 0.5) * size * 1.55;
  const slotY = bufY + v.pick(12, 9);
  const slotW = v.pick(120, 96);
  const slotH = v.pick(34, 26);
  const memRow = (name: string) => s.changed.includes(name) || s.read?.name === name;
  const word = (name: string, value: number) =>
    name === "m" ? (value ? (ko ? "잠김" : "locked") : ko ? "풀림" : "free") : String(value);

  return (
    <>
      {s.cpus.map((_, i) => (
        <Zone
          key={`buf-zone-${i}`}
          x={xs[i]}
          y={bufY}
          w={bufW}
          h={bufH}
          label={ko ? "저장 버퍼" : "Store buffer"}
          tone={s.drained.includes(i as 0 | 1) ? "focus" : "idle"}
          on={s.cpus[i].buffer.length > 0}
        />
      ))}
      {s.cpus.map((_, i) => {
        const side = i === 0 ? -1 : 1;
        const on = s.drained.includes(i as 0 | 1);
        return (
          <Wire
            key={`drain-${i}`}
            from={{ x: xs[i], y: bufY + bufH / 2 }}
            bend={[{ x: xs[i], y: memY }]}
            to={{ x: v.cx + side * (memW / 2 + 2), y: memY }}
            tone={on ? CPU_TONE[i] : "idle"}
            active={on}
            arrow={!v.narrow}
          />
        );
      })}
      {!v.narrow && s.read
        ? (() => {
            const i = s.read.cpu;
            const side = i === 0 ? -1 : 1;
            const c = s.cpus[i];
            const y = rowY(c.lines.length);
            const x = v.cx + side * 50;
            return (
              <Wire
                key={`read-${i}`}
                from={{ x, y: memY - memH / 2 - 2 }}
                bend={[{ x, y }]}
                to={{ x: xs[i] - side * (cardW / 2 + 4), y }}
                tone="focus"
                active
                arrow
              />
            );
          })()
        : null}
      {s.sync ? (
        <Wire
          key="sync"
          from={{ x: xs[0] + cardW / 2 + 4, y: rowY(2) }}
          to={{ x: xs[1] - cardW / 2 - 4, y: rowY(0) }}
          tone="violet"
          active={s.cpus[1].at === 0}
          arrow
        />
      ) : null}
      {s.cpus.map((c, i) => (
        <Card
          key={`cpu-${i}`}
          x={xs[i]}
          y={cardY}
          w={cardW}
          size={size}
          depth={v.pick(12, 6)}
          tone={CPU_TONE[i]}
          title={`CPU ${i}: ${c.thread}`}
          rows={rowsOf(c, s, i)}
        />
      ))}
      {s.cpus.map((c, i) =>
        c.buffer.length ? (
          c.buffer.map((p) => (
            <Block
              key={`pending-${i}-${p.name}`}
              x={xs[i]}
              y={slotY}
              w={slotW}
              h={slotH}
              depth={v.pick(7, 4)}
              tone={CPU_TONE[i]}
              label={`${p.name} = ${p.value}`}
              size={v.pick(17, 13)}
              from={{ x: xs[i], y: cardY + cardH / 2 }}
              lift
            />
          ))
        ) : (
          <Block key={`slot-${i}`} x={xs[i]} y={slotY} w={slotW} h={slotH} tone="ghost" />
        ),
      )}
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
          value: word(p.name, p.value),
          mono: p.name !== "m",
          tone: memRow(p.name) ? "focus" : undefined,
        }))}
      />
      {s.result ? (
        <Pill
          key="result"
          x={v.cx}
          y={pillY}
          text={s.result}
          tone={s.mode === "sb" ? "danger" : "done"}
          size={pillSize}
          mono
        />
      ) : null}
    </>
  );
}

export function MemoryOrderingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "쓴 차례와 보이는 차례: 저장 버퍼"
          : "Write order and visibility order: the store buffer"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MoState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
