"use client";

// 자원 할당 그래프와 기다림 그래프 (레슨 wait-for-graph).
// 단일 자원 RAG -> WFG 축약, 고리 없는 사슬(T1 -> T2 -> T3), 다중 자원(R1 2개, R2 1개) 고리 해소를 그린다.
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
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type NodeId, type WaitGraphState } from "./frames";

function edgeTone(
  hl?: "danger" | "focus" | "done",
  kind?: "hold" | "want" | "waitfor",
): Exclude<Tone, "ghost" | "dark"> {
  if (hl) return hl;
  if (kind === "hold") return "active";
  return "focus";
}

function actors(s: WaitGraphState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const zoneW = v.pick(840, 376);
  const zoneH = v.pick(350, 326);
  const gap = v.pick(28, 18);
  const total = zoneH + gap + pillH;
  const top = (v.h - total) / 2;
  const zoneY = top + zoneH / 2;
  const pillY = top + zoneH + gap + pillH / 2;

  const nodeW = v.pick(118, 96);
  const nodeH = v.pick(58, 44);
  const resW = v.pick(124, 102);
  const resH = v.pick(62, 46);

  const zoneTitle =
    s.mode === "chain"
      ? ko
        ? "기다림 그래프 (고리 없는 사슬)"
        : "Wait-for graph (chain, no cycle)"
      : s.collapsed
        ? ko
          ? "기다림 그래프 (자원 축약)"
          : "Wait-for graph (collapsed)"
        : s.mode === "multi-instance"
          ? ko
            ? "자원 할당 그래프 (R1 은 2개, R2 는 1개)"
            : "Resource allocation graph (R1 x2, R2 x1)"
          : ko
            ? "자원 할당 그래프 (단일 자원)"
            : "Resource allocation graph (1 per lock)";

  // Compute node coordinates cleanly per layout mode to avoid any crossing
  const pos: Partial<Record<NodeId, Point>> = {};
  const sizeOf: Partial<Record<NodeId, { w: number; h: number }>> = {};

  if (s.mode === "chain") {
    const gapX = v.pick(240, 130);
    const cy = zoneY + v.pick(12, 10);
    const w = v.pick(136, 86);
    pos.T1 = { x: spread(v.cx, 3, gapX, 0), y: cy };
    pos.T2 = { x: spread(v.cx, 3, gapX, 1), y: cy };
    pos.T3 = { x: spread(v.cx, 3, gapX, 2), y: cy };
    sizeOf.T1 = { w, h: nodeH };
    sizeOf.T2 = { w, h: nodeH };
    sizeOf.T3 = { w, h: nodeH };
  } else if (s.collapsed) {
    const dx = v.pick(180, 108);
    const cy = zoneY + v.pick(12, 10);
    pos.T1 = { x: v.cx - dx, y: cy };
    pos.T2 = { x: v.cx + dx, y: cy };
    sizeOf.T1 = { w: nodeW, h: nodeH };
    sizeOf.T2 = { w: nodeW, h: nodeH };
  } else if (s.mode === "single-cycle") {
    // Diamond: T1 left, T2 right, A(R1) top, B(R2) bottom
    const dx = v.pick(220, 116);
    const dy = v.pick(84, 78);
    const cy = zoneY + v.pick(14, 12);
    pos.T1 = { x: v.cx - dx, y: cy };
    pos.T2 = { x: v.cx + dx, y: cy };
    pos.R1 = { x: v.cx, y: cy - dy };
    pos.R2 = { x: v.cx, y: cy + dy };
    sizeOf.T1 = { w: nodeW, h: nodeH };
    sizeOf.T2 = { w: nodeW, h: nodeH };
    sizeOf.R1 = { w: resW, h: resH };
    sizeOf.R2 = { w: resW, h: resH };
  } else {
    // Multi-instance: Top row R1 (left-center) & T3 (far right), Bottom row T1 (left) & R2 (center) & T2 (right)
    if (v.narrow) {
      const cy = zoneY + 14;
      pos.R1 = { x: v.cx - 88, y: cy - 86 };
      pos.T3 = { x: v.cx + 96, y: cy - 86 };
      pos.T1 = { x: v.cx - 108, y: cy + 16 };
      pos.T2 = { x: v.cx + 108, y: cy + 16 };
      pos.R2 = { x: v.cx, y: cy + 102 };
      sizeOf.R1 = { w: 108, h: 46 };
      sizeOf.T3 = { w: 102, h: 44 };
      sizeOf.T1 = { w: 100, h: 44 };
      sizeOf.T2 = { w: 100, h: 44 };
      sizeOf.R2 = { w: 108, h: 46 };
    } else {
      const cy = zoneY + 14;
      pos.R1 = { x: v.cx - 40, y: cy - 86 };
      pos.T3 = { x: v.cx + 270, y: cy - 86 };
      pos.T1 = { x: v.cx - 270, y: cy + 14 };
      pos.T2 = { x: v.cx + 190, y: cy + 14 };
      pos.R2 = { x: v.cx - 40, y: cy + 106 };
      sizeOf.R1 = { w: 144, h: 62 };
      sizeOf.T3 = { w: 136, h: 58 };
      sizeOf.T1 = { w: 132, h: 58 };
      sizeOf.T2 = { w: 132, h: 58 };
      sizeOf.R2 = { w: 144, h: 62 };
    }
  }

  const labelOf = (id: NodeId): string => {
    if (id === "R1") return s.mode === "multi-instance" ? "R1 (x2)" : ko ? "잠금 A" : "Lock A";
    if (id === "R2") return s.mode === "multi-instance" ? "R2 (x1)" : ko ? "잠금 B" : "Lock B";
    return id;
  };

  function connect(from: NodeId, to: NodeId, offsetY = 0): { a: Point; b: Point } {
    const p1 = pos[from]!;
    const p2 = pos[to]!;
    const s1 = sizeOf[from]!;
    const s2 = sizeOf[to]!;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const pad = 6;
    if (Math.abs(dy) < 10) {
      const dir = dx >= 0 ? 1 : -1;
      return {
        a: { x: p1.x + dir * (s1.w / 2 + pad), y: p1.y + offsetY },
        b: { x: p2.x - dir * (s2.w / 2 + pad), y: p2.y + offsetY },
      };
    }
    const sx = Math.abs(dx) > 0 ? (s1.w / 2 + pad) / Math.abs(dx) : 1e9;
    const sy = Math.abs(dy) > 0 ? (s1.h / 2 + pad) / Math.abs(dy) : 1e9;
    const t1 = Math.min(sx, sy);
    const ex = Math.abs(dx) > 0 ? (s2.w / 2 + pad) / Math.abs(dx) : 1e9;
    const ey = Math.abs(dy) > 0 ? (s2.h / 2 + pad) / Math.abs(dy) : 1e9;
    const t2 = Math.min(ex, ey);
    return {
      a: { x: p1.x + dx * t1, y: p1.y + dy * t1 },
      b: { x: p2.x - dx * t2, y: p2.y - dy * t2 },
    };
  }

  const visibleNodes = (Object.keys(pos) as NodeId[]).filter((id) => pos[id]);

  return (
    <>
      <Zone
        key="graph-zone"
        x={v.cx}
        y={zoneY}
        w={zoneW}
        h={zoneH}
        label={zoneTitle}
        tone={s.verdictTone === "danger" ? "danger" : s.verdictTone === "done" ? "done" : "idle"}
        on={s.verdictTone !== "idle"}
      />
      {visibleNodes.map((id) => {
        const p = pos[id]!;
        const sz = sizeOf[id]!;
        return (
          <Block
            key={`node-${id}`}
            x={p.x}
            y={p.y}
            w={sz.w}
            h={sz.h}
            depth={v.pick(8, 5)}
            tone={s.nodeTone[id]}
            label={labelOf(id)}
            sub={s.nodeSub[id]}
            size={v.pick(16, 12)}
          />
        );
      })}
      {s.edges.map((e, idx) => {
        if (!pos[e.from] || !pos[e.to]) return null;
        const offset =
          s.collapsed && s.mode === "single-cycle"
            ? e.from === "T1"
              ? v.pick(-10, -8)
              : v.pick(10, 8)
            : 0;
        const { a, b } = connect(e.from, e.to, offset);
        const edgeLabel =
          e.kind === "hold"
            ? ko
              ? "점유"
              : "holds"
            : e.kind === "want"
              ? ko
                ? "요청"
                : "wants"
              : ko
                ? "대기"
                : "waits";
        const t = edgeTone(e.highlight, e.kind);
        const showLabel = !(v.narrow && s.mode === "multi-instance");
        let lx = (a.x + b.x) / 2;
        let ly = (a.y + b.y) / 2;
        if (s.mode === "chain") {
          ly -= nodeH / 2 + v.pick(16, 14);
        } else if (s.collapsed && s.mode === "single-cycle") {
          ly += e.from === "T1" ? -v.pick(22, 18) : v.pick(22, 18);
        } else if (s.mode === "single-cycle") {
          const cx = v.cx;
          const cy = zoneY + v.pick(14, 12);
          lx += lx < cx ? -v.pick(36, 28) : v.pick(36, 28);
          ly += ly < cy ? -v.pick(12, 10) : v.pick(12, 10);
        } else if (s.mode === "multi-instance") {
          if (Math.abs(a.y - b.y) < 10) {
            ly -= 18;
          } else {
            const cx = v.cx - 40;
            const cy = zoneY + 14;
            lx += lx < cx ? -36 : 36;
            ly += ly < cy ? -14 : 14;
          }
        }
        return (
          <g key={`edge-${e.from}-${e.to}-${idx}`}>
            <Wire from={a} to={b} tone={t} arrow broken={e.kind === "want"} />
            {showLabel && <Say x={lx} y={ly} text={edgeLabel} tone={t} size={v.pick(15, 12)} />}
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

export function WaitForGraphScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "자원 할당 그래프와 기다림 그래프" : "Resource allocation and wait-for graphs"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
