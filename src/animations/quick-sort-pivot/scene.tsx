"use client";

// 기준 고르기 (DSA-005). 층 그림의 색은 퀵 정렬 장면과 같다. 적어 두기 그림은 파랑이 먼저 하는 무리, 주황이 적어 둔 무리, 초록이 기준이다.
import { Block, Pill, Say, ScenePlayer, Shelf, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { layerActors } from "../quick-sort/layer-actors";
import { describe, scenarios, type PivotState } from "./frames";

type Notes = Extract<PivotState, { view: "notes" }>;

function drawNotes(s: Notes, v: StageView, ko: boolean) {
  const unit = v.pick(29, 14.5);
  const h = v.pick(66, 50);
  const left = v.pick(110, 24);
  const top = v.cy - v.pick(70, 72);
  const below = top + v.pick(150, 138);
  const size = v.pick(26, 17);
  const stackX = v.pick(760, 336);
  const stackW = v.pick(150, 88);
  const base = below + h / 2;
  const width = s.group * unit;
  const [small, large] = s.split ?? [0, 0];
  const parts = s.split
    ? [
        { key: "small", from: 0, n: small, first: s.first === "small" },
        { key: "large", from: small + 1, n: large, first: s.first === "large" },
      ]
    : [];
  return (
    <>
      <Say
        key="nowName"
        x={left + 8 * unit}
        y={top - h / 2 - v.pick(40, 32)}
        size={v.pick(20, 13)}
        text={ko ? "지금 가르는 무리" : "group being split"}
        dim
      />
      <Block
        key="group"
        x={left + width / 2}
        y={top}
        w={width - 4}
        h={h}
        size={size}
        mono
        label={String(s.group)}
        tone="idle"
      />
      <Shelf key="groupShelf" x={left + 8 * unit} y={top + h / 2 + 9} w={16 * unit + 12} />
      <Shelf key="partShelf" x={left + 8 * unit} y={base + 9} w={16 * unit + 12} />
      {parts.map((p) => (
        <Block
          key={p.key}
          x={left + (p.from + p.n / 2) * unit}
          y={below}
          w={p.n * unit - 4}
          h={h}
          size={size}
          depth={v.pick(9, 5)}
          mono
          label={String(p.n)}
          tone={p.first ? "active" : "focus"}
          lift={p.first}
        />
      ))}
      {s.split ? (
        <Block
          key="pivot"
          x={left + (small + 0.5) * unit}
          y={below}
          w={unit - 4}
          h={h}
          size={v.pick(20, 12)}
          depth={v.pick(5, 3)}
          mono
          label="1"
          tone="done"
        />
      ) : null}
      {parts.map((p) => (
        <Say
          key={`${p.key}Name`}
          x={left + (p.from + p.n / 2) * unit + (p.key === "small" ? v.pick(0, 8) : 0)}
          y={base + v.pick(44, 36)}
          size={v.pick(19, 13)}
          text={p.first ? (ko ? "먼저" : "first") : ko ? "나중" : "later"}
          tone={p.first ? "active" : "focus"}
        />
      ))}
      <Say
        key="notesName"
        x={stackX}
        y={top - h / 2 - v.pick(40, 32)}
        size={v.pick(20, 13)}
        text={ko ? "적어 둔 무리" : "noted down"}
        dim
      />
      <Shelf key="notesShelf" x={stackX} y={base + 9} w={stackW + v.pick(24, 14)} />
      {s.notes.map((n, i) => (
        <Block
          key={`note${i}`}
          x={stackX}
          y={base - v.pick(27, 22) - i * v.pick(66, 54)}
          w={stackW}
          h={v.pick(54, 44)}
          size={size}
          depth={v.pick(9, 5)}
          mono
          label={String(n)}
          tone="focus"
        />
      ))}
      <Pill
        key="mode"
        x={v.cx}
        y={base + v.pick(98, 80)}
        size={v.pick(20, 14)}
        text={
          s.first === "large"
            ? ko
              ? "큰 쪽부터"
              : "larger side first"
            : s.first === "small"
              ? ko
                ? "작은 쪽부터"
                : "smaller side first"
              : ko
                ? "가르기 전"
                : "before the split"
        }
        tone={s.first === "large" ? "danger" : s.first === "small" ? "done" : "idle"}
      />
    </>
  );
}

export function QuickSortPivotScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "기준을 고르는 법과 무리의 크기" : "How the pivot decides the sizes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "layers" ? (
          <>{layerActors(v, ko, s.rows, s.total, s.sum)}</>
        ) : (
          drawNotes(s, v, ko)
        )
      }
    </ScenePlayer>
  );
}
