"use client";

// 폭포 그림: 줄마다 언제 시작해 언제 끝났는지를 막대로 눕힌다. 오른쪽으로 갈수록 나중이다.
//   <Waterfall top={120} end={400} ticks={[0, 100, 200, 300, 400]} now={200}
//     rows={[{ id: "css", name: "site.css", mono: true, bars: [{ id: "get", from: 0, until: 100, tone: "active" }] }]} />
import type { ReactNode } from "react";
import { Block, Pointer, Say, Wire, Zone, pillSize } from "./actors";
import type { Tone } from "./tone";
import { WIDE_VIEW, textUnits, type StageView } from "./view";

export interface Stretch {
  /** 줄 안에서, 단계가 바뀌어도 같은 이름 */
  id: string;
  from: number;
  until: number;
  tone: Tone;
  /** 막대 안에 적을 글. 자리가 모자라면 적지 않는다 */
  label?: string;
  mono?: boolean;
  lift?: boolean;
  dim?: boolean;
}

export interface Run {
  id: string;
  name: string;
  mono?: boolean;
  tone?: Exclude<Tone, "ghost" | "dark">;
  dim?: boolean;
  bars: readonly Stretch[];
  /** 줄의 오른쪽 바깥에 적을 글: 합계 */
  note?: string;
}

const sizes = (v: StageView, rows: number, thin: boolean) => {
  const cell = thin || rows > 5 ? v.pick(30, 20) : rows > 3 ? v.pick(38, 25) : v.pick(46, 30);
  const pad = v.pick(5, 3);
  return { cell, pad, step: cell + pad * 2 + v.pick(7, 5), small: v.pick(16, 12) };
};

/** 줄들과 눈금, 지금 시각의 이름표까지의 높이 */
export function waterfallHeight(
  v: StageView,
  rows: number,
  { now = true, thin = false }: { now?: boolean; thin?: boolean } = {},
): number {
  const { cell, pad, step, small } = sizes(v, rows, thin);
  return (
    (rows - 1) * step + cell + pad * 2 + v.pick(20, 14) + small * 0.5 + (now ? v.pick(48, 34) : 0)
  );
}

export function Waterfall(
  {
    top,
    rows,
    end,
    ticks,
    now,
    clock,
    room = 0,
    widest = [],
    thin = false,
  }: {
    top: number;
    rows: readonly Run[];
    /** 시간 줄의 끝 */
    end: number;
    /** 눈금: 숫자거나, 자리와 글 */
    ticks: readonly (number | { at: number; text: string })[];
    /** 지금 시각. 줄들을 가로지르는 선과 아래의 이름표로 보여 준다 */
    now?: number;
    /** 그 시각의 이름표에 적을 글 (기본: 시각과 ms) */
    clock?: (at: number) => string;
    /** 막대의 오른쪽에 적는 글을 위해 비워 둘 폭 */
    room?: number;
    /** 다른 단계에 나올 이름들. 가장 긴 것에 맞춰 두어 단계가 바뀌어도 줄이 밀리지 않는다 */
    widest?: readonly { name: string; mono?: boolean }[];
    /** 다른 그림과 무대를 나눠 쓸 때 줄을 얇게 한다 */
    thin?: boolean;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const { cell, pad, step, small } = sizes(v, rows.length, thin);
  const names = Math.max(
    0,
    ...[...rows, ...widest].map(({ name, mono }) => textUnits(name, mono) * small),
  );
  const clockSize = v.pick(17, 12.5);
  /** 숫자만 적을 때는 고정폭, 말로 적을 때는 본문 글꼴 */
  const digits = clock === undefined;
  const told = clock ?? ((at: number) => `${at} ms`);
  // 끝 시각의 이름표가 무대 밖으로 나가지 않게 그 절반을 비워 둔다
  const spare = Math.max(room, pillSize(told(end), clockSize, digits).w / 2 + v.pick(4, 2));
  const right = v.cx + v.pick(872, 376) / 2 - spare;
  // 이름이 없으면 오른쪽과 똑같이 비워 가운데에 맞춘다
  const left = v.cx - v.pick(872, 376) / 2 + (names ? names + v.pick(20, 10) : spare);
  const px = (right - left) / end;
  const x = (at: number) => left + at * px;
  const y = (i: number) => top + pad + cell / 2 + i * step;
  const bottom = y(rows.length - 1) + cell / 2 + pad;
  const apart = v.pick(4, 3.2);
  /** 막대들의 자리. 너무 짧은 막대는 보일 만큼 넓히고, 이어지는 막대가 그만큼 늦게 시작한다 */
  const placed = (bars: readonly Stretch[]) => {
    let edge = -Infinity;
    return bars.map((bar) => {
      const start = Math.max(x(bar.from) + v.pick(1.5, 1), edge);
      const stop = Math.max(x(bar.until) + v.pick(1.5, 1) - apart, start + v.pick(9, 6));
      edge = stop + apart;
      return { bar, start, w: stop - start };
    });
  };
  return (
    <>
      {rows.map(({ id }, i) => (
        <Zone
          key={`lane-${id}`}
          x={(x(0) + x(end)) / 2}
          y={y(i)}
          w={end * px + pad * 2}
          h={cell + pad * 2}
          tone="ghost"
        />
      ))}
      {rows.map(({ id, name, mono, tone, dim }, i) =>
        name ? (
          <Say
            key={`name-${id}`}
            x={left - v.pick(16, 8)}
            y={y(i)}
            text={name}
            size={small}
            anchor="end"
            mono={mono}
            tone={tone}
            dim={dim}
          />
        ) : null,
      )}
      {rows.flatMap(({ id, bars }, i) =>
        placed(bars).map(({ bar, start, w }) => {
          const size = v.pick(16, 12);
          const fits = bar.label && textUnits(bar.label, bar.mono) * size + v.pick(12, 7) <= w;
          return (
            <Block
              key={`${id}-${bar.id}`}
              x={start + w / 2}
              y={y(i)}
              w={w}
              h={cell}
              tone={bar.tone}
              label={fits ? bar.label : undefined}
              size={size}
              mono={bar.mono ?? false}
              lift={bar.lift}
              dim={bar.dim}
            />
          );
        }),
      )}
      {rows.map(({ id, note }, i) =>
        note ? (
          <Say
            key={`note-${id}`}
            x={x(end) + pad + v.pick(10, 5)}
            y={y(i)}
            text={note}
            size={small}
            anchor="start"
          />
        ) : null,
      )}
      {ticks.map((tick) => {
        const { at, text } = typeof tick === "number" ? { at: tick, text: String(tick) } : tick;
        return (
          <Say key={`tick-${at}`} x={x(at)} y={bottom + v.pick(20, 14)} text={text} size={small} />
        );
      })}
      {now === undefined ? null : (
        <>
          <Wire key="now" from={{ x: x(now), y: top }} to={{ x: x(now), y: bottom }} free />
          <Pointer
            key="clock"
            x={x(now)}
            y={bottom + v.pick(34, 23)}
            label={told(now)}
            mono={digits}
            size={clockSize}
          />
        </>
      )}
    </>
  );
}
