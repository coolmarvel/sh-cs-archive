"use client";

// 메모리보다 큰 줄 정렬하기 (DSA-005). 위아래 두 줄이 디스크, 가운데 네 칸이 메모리다. 주황이 메모리에 있는 카드, 초록이 정렬된 줄이다.
import {
  Block,
  Say,
  ScenePlayer,
  Shelf,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { nameOf, type Card } from "../insertion-sort/cards";
import { PIECES, ROOM, WAYS, describe, roundsOf, scenarios, type ExternalState } from "./frames";

type Disk = Extract<ExternalState, { view: "disk" }>;
type Rounds = Extract<ExternalState, { view: "rounds" }>;

function drawDisk(s: Disk, v: StageView, ko: boolean) {
  const step = v.pick(66, 29.5);
  const gap = v.pick(26, 10);
  const w = v.pick(58, 26);
  const h = v.pick(58, 46);
  const size = v.pick(23, 14);
  const n = s.source.length;
  const rows = {
    source: v.cy - v.pick(148, 130),
    target: v.cy + v.pick(168, 146),
  };
  const memY = v.cy + v.pick(10, 8);
  const memStep = v.pick(108, 66);
  const memW = v.pick(92, 56);
  const memX = (i: number) => v.cx + (i - (ROOM - 1) / 2) * memStep;
  const x = (row: "source" | "target", i: number) => {
    const apart = s.split === row ? gap : 0;
    const width = n * step + 2 * apart;
    return v.cx - width / 2 + step / 2 + i * step + Math.floor(i / ROOM) * apart;
  };
  const shelves = (row: "source" | "target") =>
    [0, 1, 2].map((k) => (
      <Shelf
        key={`${row}${k}`}
        x={(x(row, k * ROOM) + x(row, k * ROOM + ROOM - 1)) / 2}
        y={rows[row] + h / 2 + v.pick(9, 7)}
        w={ROOM * step + (s.split === row ? v.pick(4, 1) : 2)}
      />
    ));
  /** 디스크의 카드. 조각으로 띄운 줄과 다 합친 줄은 정렬된 것이다 */
  const onDisk = (row: "source" | "target", slots: readonly (Card | null)[]) =>
    slots.map((c, i) =>
      c ? (
        <Block
          key={c.id}
          x={x(row, i)}
          y={rows[row]}
          w={w}
          h={h}
          depth={v.pick(6, 3)}
          size={size}
          mono
          label={nameOf(c)}
          tone={row === "target" ? "done" : s.split === "source" ? "teal" : "idle"}
        />
      ) : null,
    );
  const merging = s.split === "source";
  const name = (key: string, y: number, text: string) => (
    <Say key={key} x={v.cx} y={y} size={v.pick(19, 13)} text={text} dim />
  );
  return (
    <>
      {name(
        "sourceName",
        rows.source - h / 2 - v.pick(32, 26),
        merging
          ? ko
            ? "디스크: 정렬된 조각 셋"
            : "disk: three sorted pieces"
          : ko
            ? "디스크"
            : "disk",
      )}
      {shelves("source")}
      <Zone
        key="memory"
        x={v.cx}
        y={memY}
        w={ROOM * memStep + v.pick(28, 14)}
        h={v.pick(104, 82)}
        tone="focus"
        on={s.memory.some(Boolean)}
      />
      {name("memoryName", memY - v.pick(74, 60), ko ? "메모리 네 칸" : "memory: four cells")}
      {s.memory.map((c, i) =>
        c ? null : (
          <Block
            key={`slot${i}`}
            x={memX(i)}
            y={memY}
            w={memW}
            h={v.pick(66, 52)}
            depth={0}
            tone="ghost"
          />
        ),
      )}
      {name(
        "targetName",
        rows.target - h / 2 - v.pick(26, 22),
        merging
          ? ko
            ? "디스크: 합친 줄"
            : "disk: merged line"
          : ko
            ? "디스크: 정렬된 조각"
            : "disk: sorted pieces",
      )}
      {shelves("target")}
      {onDisk("source", s.source)}
      {s.memory.map((c, i) =>
        c ? (
          <Block
            key={c.id}
            x={memX(i)}
            y={memY}
            w={memW}
            h={v.pick(66, 52)}
            depth={v.pick(8, 5)}
            size={v.pick(27, 18)}
            mono
            label={nameOf(c)}
            tone={s.sorted || (merging && i === ROOM - 1) ? "done" : "focus"}
            lift={merging && i === ROOM - 1}
          />
        ) : null,
      )}
      {onDisk("target", s.target)}
    </>
  );
}

function drawRounds(s: Rounds, v: StageView, ko: boolean) {
  const cols = [v.cx - v.pick(290, 140), v.cx + v.pick(10, 0), v.cx + v.pick(300, 142)];
  const widths = [v.pick(170, 84), v.pick(370, 180), v.pick(170, 84)];
  const h = v.pick(66, 52);
  const rowStep = v.pick(112, 94);
  const top = v.cy - rowStep + v.pick(28, 22);
  const heads = ko
    ? ["한 번에", "합칠 때마다 남는 조각", "횟수"]
    : ["at a time", "pieces left after each round", "rounds"];
  const tones: readonly Tone[] = ["danger", "focus", "done"];
  return (
    <>
      {heads.map((text, i) => (
        <Say
          key={`head${i}`}
          x={cols[i]}
          y={top - h / 2 - v.pick(38, 32)}
          size={v.pick(20, 13)}
          text={text}
          dim
        />
      ))}
      {WAYS.map((ways, k) => (
        <Shelf
          key={`shelf${ways}`}
          x={(cols[0] - widths[0] / 2 + cols[2] + widths[2] / 2) / 2}
          y={top + k * rowStep + h / 2 + 8}
          w={cols[2] - cols[0] + widths[0] + v.pick(24, 8)}
        />
      ))}
      {WAYS.slice(0, s.rows).flatMap((ways, k) => {
        const left = roundsOf(PIECES, ways);
        const labels = [
          ko ? `${ways}줄` : String(ways),
          left.join(", "),
          ko ? `${left.length}번` : String(left.length),
        ];
        return labels.map((label, i) => (
          <Block
            key={`${ways}-${i}`}
            x={cols[i]}
            y={top + k * rowStep}
            w={widths[i]}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(24, 15)}
            label={label}
            tone={i === 2 && s.stress ? tones[k] : i === 2 ? "active" : "idle"}
            lift={i === 2 && s.stress}
          />
        ));
      })}
    </>
  );
}

export function ExternalSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "메모리보다 큰 줄 정렬하기" : "Sorting more than fits in memory"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "disk" ? drawDisk(s, v, ko) : drawRounds(s, v, ko))}
    </ScenePlayer>
  );
}
