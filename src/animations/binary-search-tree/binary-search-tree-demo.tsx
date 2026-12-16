"use client";

// 이진 탐색 트리 장면 (DSA-009). 노드의 가로 자리는 키의 차례, 세로 자리는 깊이라서 회전하면 노드가 위아래로만 움직인다.
// 지금 노드는 파란 바탕, 레드블랙의 빨강 노드는 해시 테이블 장면과 같은 점선 테두리(stage-ht-node--red), 찾다가 멈춘
// 빈자리는 점선 원. 맨 아래 중위 순회 줄은 노드를 아래로 내린 것이다. 노드와 간선만 Motion 으로 미끄러진다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  SCENARIOS,
  SCENARIO_LABELS,
  bstFrames,
  stateLine,
  type BstState,
  type Chip,
  type NodeView,
} from "./frames";
import {
  CALL_Y,
  CHIP_H,
  CHIP_Y,
  LEGEND_Y,
  MARGIN,
  NODE_R,
  SCENE_TEXT,
  VIEW_H,
  VIEW_W,
  WALK_LABEL_Y,
  WALK_Y,
  at,
  chipW,
  currentId,
  keyX,
  labelAt,
  labels,
  walkRow,
} from "./layout";

const SPRING = { type: "spring", stiffness: 240, damping: 26 } as const;

/** 칩의 색: 끝난 일은 success, 문제가 남은 단계는 warning, 나머지 알림은 accent */
const CHIP_TONE: Record<Chip, "committed" | "waiting" | "active"> = {
  found: "committed",
  missing: "waiting",
  added: "committed",
  leaf: "active",
  one: "active",
  two: "active",
  copied: "active",
  linked: "committed",
  cut: "committed",
  chain: "waiting",
  bushy: "committed",
  recolor: "waiting",
  outer: "waiting",
  inner: "waiting",
  uneven: "waiting",
  up: "active",
  ok: "committed",
};

export function BstScene({ s, label, locale }: { s: BstState; label: string; locale: Locale }) {
  const t = SCENE_TEXT[locale];
  const sc = s.scenario;
  const byId = new Map(s.nodes.map((n) => [n.id, n]));
  const now = currentId(s);
  const chip = s.chip && t.chips[s.chip];
  const ghostFrom = s.ghost && at(sc, byId.get(s.ghost.parent) as NodeView);
  const ghostAt = s.ghost && at(sc, s.ghost);
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      {s.call !== "-" && (
        <text className="stage-sort-range" x={MARGIN} y={CALL_Y}>
          {s.call}
        </text>
      )}
      <text className="stage-sort-count" x={VIEW_W - MARGIN} y={CALL_Y}>
        {t.height(s.height, s.compares)}
      </text>
      {s.chip && chip && (
        <g>
          <rect
            className={`stage-iso-chip stage-iso-chip--${CHIP_TONE[s.chip]}`}
            x={MARGIN}
            y={CHIP_Y}
            width={chipW(chip)}
            height={CHIP_H}
          />
          <text
            className="stage-iso-chip-label"
            x={MARGIN + chipW(chip) / 2}
            y={CHIP_Y + CHIP_H / 2 + 4}
          >
            {chip}
          </text>
        </g>
      )}
      {/* 간선: 아래쪽 노드로 구별해 노드와 같은 용수철로 움직인다. 노드가 위를 덮으므로 가운데끼리 잇는다 */}
      {s.nodes.map((n) => {
        const parent = n.parent === null ? undefined : byId.get(n.parent);
        if (!parent) return null;
        const a = at(sc, parent);
        const b = at(sc, n);
        return (
          <motion.line
            key={`e${n.id}`}
            className={`stage-heap-edge${s.path.includes(n.id) ? " stage-heap-edge--active" : ""}`}
            initial={false}
            animate={{ x1: a.x, y1: a.y, x2: b.x, y2: b.y }}
            transition={SPRING}
          />
        );
      })}
      {ghostFrom && ghostAt && (
        <g>
          <line
            className="stage-heap-edge stage-heap-edge--active"
            x1={ghostFrom.x}
            y1={ghostFrom.y}
            x2={ghostAt.x}
            y2={ghostAt.y}
          />
          <circle
            className="stage-heap-node stage-heap--cand"
            cx={ghostAt.x}
            cy={ghostAt.y}
            r={NODE_R}
          />
        </g>
      )}
      {s.nodes.map((n) => (
        <motion.g key={`n${n.id}`} initial={false} animate={at(sc, n)} transition={SPRING}>
          <circle
            className={`stage-heap-node${n.id === now ? " stage-heap--k" : n.red ? " stage-ht-node--red" : ""}`}
            r={NODE_R}
          />
          {/* 지금 노드가 빨강이면 파란 바탕 위에 흰 점선을 한 겹 더 */}
          {n.id === now && n.red && (
            <circle className="stage-ht-node--red" fill="none" r={NODE_R} />
          )}
          <text className="stage-heap-value" y={5}>
            {n.key}
          </text>
        </motion.g>
      ))}
      {labels(s, locale).map(({ node, text }) => {
        const p = labelAt(sc, node, text);
        return (
          <text
            key={`l${node.id}`}
            className="stage-ps-mono stage-ps-mono--small"
            x={p.x}
            y={p.y}
            textAnchor={p.anchor}
          >
            {text}
          </text>
        );
      })}
      <text className="stage-sort-legend" x={MARGIN} y={WALK_LABEL_Y}>
        {t.walk}
      </text>
      {walkRow(s).map(({ key, text }) => (
        <text key={`w${key}`} className="stage-heap-vars" x={keyX(sc, key)} y={WALK_Y}>
          {text}
        </text>
      ))}
      <text className="stage-sort-legend" x={MARGIN} y={LEGEND_Y}>
        {sc === "redblack" ? t.legendColors : t.legend}
      </text>
    </svg>
  );
}

export function BinarySearchTreeDemo({ title }: { title?: Record<Locale, string> }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice(0));
  const scenario = SCENARIOS[preset];
  const frames = useMemo(() => bstFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "이진 탐색 트리: 찾기, 넣기, 지우기와 균형"
      : "Binary search tree: find, insert, delete and balance");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <BstScene s={frame.state} label={stateLine(frame.state)} locale={locale} />
      )}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {SCENARIOS.map((sc, i) => (
              <button
                key={sc}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(SCENARIO_LABELS[locale][sc])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
