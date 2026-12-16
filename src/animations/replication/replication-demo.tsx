"use client";

// 복제와 WAL 보내기 장면 (DB-008). 맨 위 앱 띠(보낸 명령과 결과 칩, 읽은 값과 옛 값 / 새 값 칩, 동기 시나리오의 단계 칩),
// 서버 칸 둘(이름, 역할 칩, 타임라인 칩, 위치, accounts 행, 최근 WAL 기록), 두 서버 사이 메시지 띠(WALData w, 상태 보고 r,
// 받지 못한 w 와 끊김은 점선), 아래에 주 서버의 pg_stat_replication, 복제 슬롯, 승격 시나리오의 00000002.history.
// 이번 단계에 바뀐 줄은 stage-dl-ran, 바뀐 상자는 stage-dl-lock--changed. 넓은 배치와 좁은 배치(400)를 함께 그린다(layout.ts, ADR-0008).
// 무엇을 어디에 그릴지는 layout.ts 의 sceneItems 가 정하고, 이 부품은 그 목록을 SVG 로 옮기기만 한다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  replicationFrames,
  stateLine,
  type ReplScenario,
  type ReplState,
} from "./frames";
import { REPL_SCENE_TEXT, narrow, sceneItems, wide, type Geometry, type Item } from "./layout";

/** 선 끝의 화살촉: 선 방향으로 8px 길이, 폭 8px 삼각형 */
function arrowHead(it: Extract<Item, { t: "line" }>): string {
  const dx = it.x2 - it.x1;
  const dy = it.y2 - it.y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = it.x2 - ux * 8;
  const by = it.y2 - uy * 8;
  return `${it.x2},${it.y2} ${bx - uy * 4},${by + ux * 4} ${bx + uy * 4},${by - ux * 4}`;
}

function ReplStage({
  state: s,
  locale,
  g,
  className,
}: {
  state: ReplState;
  locale: Locale;
  g: Geometry;
  className: string;
}) {
  const items = sceneItems(s, g, locale);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      {items.map((it, i) => {
        if (it.t === "rect")
          return (
            <rect
              key={i}
              className={it.cls}
              x={it.box.x}
              y={it.box.y}
              width={it.box.w}
              height={it.box.h}
            />
          );
        if (it.t === "line")
          return (
            <g key={i}>
              <line className={it.cls} x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} />
              {it.head ? <polygon className={it.head} points={arrowHead(it)} /> : null}
            </g>
          );
        return (
          <text
            key={i}
            className={it.cls}
            x={it.x}
            y={it.y}
            textAnchor={it.anchor === "start" ? undefined : it.anchor}
          >
            {it.text}
          </text>
        );
      })}
    </svg>
  );
}

export function ReplicationDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: ReplScenario = SCENARIOS[preset];
  const frames = useMemo(() => replicationFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => wide(scenario), [scenario]);
  const gn = useMemo(() => narrow(scenario), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? REPL_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <ReplStage state={frame.state} locale={locale} g={gw} className="stage-only-wide" />
          <ReplStage
            state={frame.state}
            locale={locale}
            g={gn}
            className="stage-svg--narrow stage-only-narrow"
          />
        </>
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
