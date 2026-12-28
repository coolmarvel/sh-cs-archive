"use client";

// 넣거나 빼거나 (DSA-008). 주황이 방금 적은 칸, 파랑이 뺄 때 보는 칸, 보라가 넣을 때 보는 칸과 가방에 든 짐, 초록이 채워 둔 칸이다.
import { Block, Board, Pill, ScenePlayer } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ITEMS, LIMIT } from "./bag";
import { VALUES, bagActors, bagPlace } from "./bag-actors";
import {
  cellsOf,
  describe,
  scenarios,
  valueOf,
  weightOf,
  type BagState,
  type Spot,
} from "./frames";

type Of<V extends BagState["view"]> = Extract<BagState, { view: V }>;

function pack(s: Of<"pack">, v: StageView, ko: boolean) {
  const unit = v.pick(88, 38);
  const h = v.pick(92, 66);
  const gap = v.pick(18, 8);
  const top = v.cy - v.pick(126, 104);
  const bagY = v.cy + v.pick(66, 50);
  const all = ITEMS.reduce((a, x) => a + x.weight, 0) * unit + (ITEMS.length - 1) * gap;
  const bagLeft = v.cx - (LIMIT * unit) / 2;
  const used = weightOf(s.packed);
  const ratio = (x: (typeof ITEMS)[number]) => String(Math.round((x.value / x.weight) * 100) / 100);
  return (
    <>
      <Block
        key="bag"
        x={v.cx}
        y={bagY}
        w={LIMIT * unit + v.pick(26, 16)}
        h={h + v.pick(26, 18)}
        size={v.pick(21, 15)}
        mono={false}
        label={
          used === 0 ? (ko ? `가방: ${LIMIT}kg 까지` : `the bag: up to ${LIMIT} kg`) : undefined
        }
        tone="ghost"
      />
      {ITEMS.map((x, i) => {
        const before = ITEMS.slice(0, i).reduce((a, y) => a + y.weight, 0);
        const inBag = s.packed.includes(x.name);
        const front = ITEMS.slice(0, i)
          .filter((y) => s.packed.includes(y.name))
          .reduce((a, y) => a + y.weight, 0);
        return (
          <Block
            key={x.name}
            x={
              inBag
                ? bagLeft + (front + x.weight / 2) * unit
                : v.cx - all / 2 + (before + x.weight / 2) * unit + i * gap
            }
            y={inBag ? bagY : top}
            w={x.weight * unit - v.pick(10, 5)}
            h={h}
            depth={v.pick(10, 6)}
            size={v.pick(25, 16)}
            mono={false}
            label={ko ? `${x.name}: 값 ${x.value}` : `${x.name}: ${x.value}`}
            sub={
              s.ratio
                ? ko
                  ? `1kg 에 ${ratio(x)}`
                  : `${ratio(x)} a kg`
                : ko
                  ? `${x.weight}kg`
                  : `${x.weight} kg`
            }
            tone={inBag ? "violet" : "idle"}
          />
        );
      })}
      <Pill
        key="say"
        x={v.cx}
        y={bagY + h / 2 + v.pick(66, 50)}
        size={v.pick(20, 14)}
        text={
          used
            ? ko
              ? `${used}kg, 값 ${valueOf(s.packed)}`
              : `${used} kg, worth ${valueOf(s.packed)}`
            : ko
              ? "상자의 길이가 무게"
              : "the length of a box is its weight"
        }
        tone={valueOf(s.packed) === 17 ? "focus" : used ? "violet" : "idle"}
      />
    </>
  );
}

function table(s: Of<"table">, v: StageView, ko: boolean) {
  const y = v.cy - v.pick(8, 6);
  const at = bagPlace(v, y);
  const has = (list: readonly Spot[], r: number, c: number) =>
    list.some((p) => p[0] === r && p[1] === c);
  const filled = (r: number, c: number) => r < s.upTo[0] || (r === s.upTo[0] && c <= s.upTo[1]);
  const tone = (r: number, c: number): Tone =>
    !filled(r, c)
      ? "ghost"
      : has(s.wrote, r, c)
        ? "focus"
        : has(s.skip, r, c)
          ? "active"
          : has(s.take, r, c)
            ? "violet"
            : "done";
  const [wr, wc] = s.wrote[s.wrote.length - 1];
  const item = ITEMS[wr - 1];
  const ended = wr === ITEMS.length && !s.skip.length;
  const skip = s.skip.length ? VALUES[wr - 1][wc] : 0;
  const take = s.take.length ? VALUES[wr - 1][wc - item.weight] : 0;
  return (
    <>
      {bagActors(
        v,
        y,
        ko,
        (r, c) => ({ text: filled(r, c) ? String(VALUES[r][c]) : "?", tone: tone(r, c) }),
        (kind, i) =>
          (kind === "row" ? i === wr : s.wrote.some((p) => p[1] === i)) ? "focus" : undefined,
      )}
      <Pill
        key="say"
        x={v.cx}
        y={at(ITEMS.length, 0).y + v.pick(74, 58)}
        size={v.pick(20, 13)}
        text={
          s.skip.length
            ? ko
              ? `빼면 ${skip}, 넣으면 ${take} + ${item.value} = ${take + item.value}`
              : `skip ${skip}, take ${take} + ${item.value} = ${take + item.value}`
            : ended
              ? ko
                ? `${LIMIT}kg 까지 담는 가장 큰 값 ${VALUES[wr][wc]}`
                : `the most value within ${LIMIT} kg: ${VALUES[wr][wc]}`
              : v.narrow
                ? `${ko ? "무게와 값" : "kg and value"}: ${ITEMS.map((x) => `${x.name} ${x.weight}, ${x.value}`).join(" / ")}`
                : ko
                  ? "줄 이름은 짐과 그 무게, 값"
                  : "row names: the item, its weight and value"
        }
        tone={s.skip.length || ended ? "focus" : "idle"}
      />
    </>
  );
}

function size(s: Of<"size">, v: StageView, ko: boolean) {
  const n = (x: number) => x.toLocaleString("en-US");
  const name = (key: string) =>
    key === "4"
      ? ko
        ? "1kg, 짐 넷"
        : "1 kg, 4 items"
      : key.replace(/(\d)(k?g)/, ko ? "$1$2" : "$1 $2");
  return (
    <Board
      key="size"
      x={v.cx}
      y={v.cy}
      size={v.pick(25, 16)}
      slots={4}
      mono={false}
      cols={[
        { label: ko ? "재는 단위" : "unit", w: v.pick(220, 124) },
        { label: ko ? "한 줄의 칸" : "cells in a row", w: v.pick(210, 116) },
        { label: ko ? "모두 셈할 칸" : "cells in all", w: v.pick(230, 116) },
      ]}
      rows={s.rows.map((r, i) => ({
        key: r.key,
        cells: [name(r.key), n(r.limit + 1), n(cellsOf(r))],
        tone: i === s.rows.length - 1 ? "focus" : "dark",
        lift: i === s.rows.length - 1,
      }))}
    />
  );
}

export function KnapsackScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "6kg 가방에 가장 값지게 담기" : "Packing the most value into 6 kg"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "pack" ? pack(s, v, ko) : s.view === "table" ? table(s, v, ko) : size(s, v, ko)
      }
    </ScenePlayer>
  );
}
