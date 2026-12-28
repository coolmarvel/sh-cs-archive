"use client";

// 캐시 줄: 이어진 것은 함께 온다 (DSA-010). 가로 한 줄이 64바이트 캐시 줄이고, 테두리가 밝은 줄이 캐시에 온 줄이다.
// 파랑은 이번에 읽은 것, 초록은 앞에서 읽은 것, 점선은 우리 것이 아닌 칸이다.
import { Block, Pill, ScenePlayer, Zone, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  LINES,
  NODES,
  NODE_CELLS,
  PER_LINE,
  VALUES,
  describe,
  lineOf,
  scenarios,
  type CacheState,
} from "./frames";

function draw(s: CacheState, v: StageView, ko: boolean) {
  const gap = v.pick(92, 45);
  const cell = { w: gap - v.pick(8, 5), h: v.pick(56, 42) };
  const row = v.pick(94, 78);
  const x = (c: number) => spread(v.cx, PER_LINE, gap, c % PER_LINE);
  const y = (line: number) => spread(v.pick(236, 190), LINES, row, line);
  const own = (c: number) =>
    s.kind === "array"
      ? c < VALUES.length
      : NODES.some((n) => c >= n.cell && c < n.cell + NODE_CELLS);
  const tone = (i: number) => (i >= s.read ? "idle" : i >= s.read - s.now ? "active" : "done");
  const cells = Array.from({ length: LINES * PER_LINE }, (_, c) => c);
  return (
    <>
      {Array.from({ length: LINES }, (_, line) => (
        <Zone
          key={`line${line}`}
          x={v.cx}
          y={y(line)}
          w={gap * PER_LINE + v.pick(16, 8)}
          h={cell.h + v.pick(24, 20)}
          tone={s.loaded.includes(line) ? "teal" : "idle"}
          on={s.loaded.includes(line)}
        />
      ))}
      {cells
        .filter((c) => !own(c))
        .map((c) => (
          <Block key={`other${c}`} x={x(c)} y={y(lineOf(c))} {...cell} depth={0} tone="ghost" />
        ))}
      {s.kind === "array"
        ? VALUES.map((value, i) => (
            <Block
              key={`value${i}`}
              x={x(i)}
              y={y(lineOf(i))}
              {...cell}
              depth={v.pick(8, 5)}
              size={v.pick(24, 16)}
              label={String(value)}
              tone={tone(i)}
              lift={s.now === 1 && i === s.read - 1}
            />
          ))
        : NODES.map((n, i) => (
            <Block
              key={`node${i}`}
              x={(x(n.cell) + x(n.cell + 1)) / 2}
              y={y(lineOf(n.cell))}
              w={gap * NODE_CELLS - v.pick(8, 5)}
              h={cell.h}
              depth={v.pick(8, 5)}
              size={v.pick(22, 14)}
              mono={false}
              label={ko ? `${n.value}, 다음` : `${n.value}, next`}
              tone={tone(i)}
              lift={s.now > 0 && i === s.read - 1}
            />
          ))}
      <Pill
        key="waits"
        x={v.cx}
        y={v.pick(480, 396)}
        text={
          ko
            ? `메모리를 기다림 ${s.waits}번`
            : `${s.waits} ${s.waits === 1 ? "wait" : "waits"} for memory`
        }
        size={v.pick(24, 16)}
        tone={s.waits ? "focus" : "idle"}
      />
    </>
  );
}

export function CacheLineAndNodesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "캐시 줄 단위로 오는 메모리" : "Memory comes in cache lines"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
