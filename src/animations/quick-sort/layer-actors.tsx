// 가르기를 층으로 쌓아 보이는 그리기 (DSA-005). 퀵 정렬 장면들이 함께 쓴다. 카드의 칸은 층이 바뀌어도 그대로라서 앉은 기준이 세로로 이어진다.
import { Block, Pill, Say, Shelf, type StageView } from "@/components/stage";
import { nameOf } from "../insertion-sort/cards";
import { GROUP_TONE } from "../quick-partition/group-actors";
import type { LayerRow } from "./frames";

export function layerActors(
  v: StageView,
  ko: boolean,
  rows: readonly LayerRow[],
  total: number,
  sum: string | null,
) {
  const n = rows[0].line.length;
  const step = v.pick(Math.min(84, 560 / n), Math.min(48, 290 / n));
  const w = step - v.pick(12, 6);
  const rowStep = v.pick(Math.min(112, 400 / total), Math.min(96, 340 / total));
  const h = Math.min(v.pick(58, 42), rowStep - v.pick(30, 26));
  const x0 = v.cx - v.pick(58, 30);
  const y0 = v.cy - ((total - 1) / 2) * rowStep + v.pick(18, 14);
  const x = (i: number) => x0 + (i - (n - 1) / 2) * step;
  return [
    sum ? (
      <Pill
        key="sum"
        x={x0}
        y={y0 - h / 2 - v.pick(40, 34)}
        size={v.pick(20, 14)}
        text={sum}
        tone="active"
        mono
      />
    ) : null,
    ...Array.from({ length: total }, (_, k) => (
      <Shelf
        key={`shelf${k}`}
        x={x0}
        y={y0 + k * rowStep + h / 2 + v.pick(8, 7)}
        w={n * step + v.pick(10, 4)}
      />
    )),
    ...rows.flatMap((row, k) =>
      row.line.map((c, i) => {
        const home = row.groups[i] === "home";
        const before = k > 0 && rows[k - 1].groups[i] === "home";
        return (
          <Block
            key={`${k}-${c.id}`}
            x={x(i)}
            y={y0 + k * rowStep}
            w={w}
            h={h}
            depth={v.pick(7, 4)}
            size={v.pick(24, 16)}
            mono
            label={nameOf(c)}
            tone={GROUP_TONE[row.groups[i]]}
            dim={home && before}
          />
        );
      }),
    ),
    ...rows.map((row, k) =>
      row.compares === null ? null : (
        <Say
          key={`tally${k}`}
          x={x(n - 1) + w / 2 + v.pick(78, 45)}
          y={y0 + k * rowStep}
          size={v.pick(20, 12)}
          text={ko ? `견줌 ${row.compares}` : `${row.compares} compared`}
          tone="focus"
        />
      ),
    ),
  ];
}
