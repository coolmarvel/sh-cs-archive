"use client";

// 기다림 그래프로 찾기: 탐지, lockdep, 복구 (레슨 deadlock-detection-and-recovery).
// 세 노드(좌, 중, 우 또는 삼각 배치)와 방향 화살표로 DFS, fcntl EDEADLK, lockdep 순서 경고를 보여 준다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DetectionState } from "./frames";

function actors(s: DetectionState, v: StageView) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const zoneW = v.pick(840, 376);
  const zoneH = v.pick(300, 290);
  const gap = v.pick(28, 18);
  const total = zoneH + gap + pillH;
  const top = (v.h - total) / 2;
  const zoneY = top + zoneH / 2;
  const pillY = top + zoneH + gap + pillH / 2;

  const nodeW = v.pick(154, s.mode === "dfs" ? 84 : 102);
  const nodeH = v.pick(74, 54);
  const pos: Record<string, Point> = {};

  if (s.mode === "dfs") {
    const gapX = v.pick(260, 132);
    const cy = zoneY + v.pick(14, 12);
    s.nodes.forEach((n, i) => {
      pos[n.id] = { x: spread(v.cx, 3, gapX, i), y: cy };
    });
  } else {
    // Left and right peers at bottom, kernel/lockdep tracker centered above so horizontal wires never cross it!
    const dx = v.pick(240, 114);
    const topNodeY = zoneY - v.pick(46, 48);
    const botNodeY = zoneY + v.pick(66, 60);
    pos[s.nodes[0].id] = { x: v.cx - dx, y: botNodeY };
    pos[s.nodes[1].id] = { x: v.cx, y: topNodeY };
    pos[s.nodes[2].id] = { x: v.cx + dx, y: botNodeY };
  }

  return (
    <>
      <Zone
        key="det-zone"
        x={v.cx}
        y={zoneY}
        w={zoneW}
        h={zoneH}
        label={s.zoneTitle}
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
        on={s.verdictTone !== "idle"}
      />
      {s.nodes.map((n) => {
        const p = pos[n.id];
        return (
          <Block
            key={`node-${n.id}`}
            x={p.x}
            y={p.y}
            w={nodeW}
            h={nodeH}
            depth={v.pick(8, 5)}
            tone={n.tone}
            lift={Boolean(n.lift)}
            label={n.label}
            sub={n.sub}
            size={v.pick(16, 12)}
          />
        );
      })}
      {s.edges.map((e, idx) => {
        const p1 = pos[e.from];
        const p2 = pos[e.to];
        if (!p1 || !p2) return null;
        const dir = p2.x >= p1.x ? 1 : -1;
        const pad = v.pick(6, 4);
        const oy = v.pick(e.offsetY ?? 0, Math.round((e.offsetY ?? 0) * 0.75));
        const lx = (p1.x + p2.x) / 2;
        const ly = p1.y + (oy <= 0 ? -v.pick(28, 22) : v.pick(28, 22));
        return (
          <g key={`edge-${e.from}-${e.to}-${idx}`}>
            <Wire
              from={{ x: p1.x + dir * (nodeW / 2 + pad), y: p1.y + oy }}
              to={{ x: p2.x - dir * (nodeW / 2 + pad), y: p2.y + oy }}
              tone={e.tone}
              arrow
              broken={Boolean(e.dashed)}
            />
            {e.label && <Say x={lx} y={ly} text={e.label} tone={e.tone} size={v.pick(15, 12)} />}
          </g>
        );
      })}
      <Pill
        key="verdict"
        x={v.cx}
        y={pillY}
        size={pillSize}
        tone={s.verdictTone}
        text={s.verdict}
      />
    </>
  );
}

export function DeadlockDetectionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "교착 상태 탐지와 복구" : "Deadlock detection and recovery"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view)}
    </ScenePlayer>
  );
}
