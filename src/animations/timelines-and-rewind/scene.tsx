"use client";

// 위아래 두 서버의 로그를 자리를 맞춰 놓는다. 파랑이 타임라인 1, 보라가 타임라인 2이고, 세로 점선이 갈라진 곳이다.
// 되감기에서는 두 서버의 페이지 줄이 서로 마주 본다 (DB-008).
import {
  Block,
  Cross,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { NODE_NAMES, describe, scenarios, type NodeView, type SplitState } from "./frames";

const LINE_TONE: Record<1 | 2, Tone> = { 1: "active", 2: "violet" };
const SLOTS = 3;

function layout(v: StageView, pages: boolean) {
  const y = { top: v.pick(140, 112), bottom: v.pick(400, 348) };
  const h = v.pick(200, 196);
  const left = v.pick(150, 24);
  const step = v.pick(220, 114);
  return {
    y,
    zone: { x: v.cx, w: v.pick(880, 376), h },
    gap: { top: y.top + h / 2, bottom: y.bottom - h / 2 },
    at: (slot: number) => left + step * (slot + 0.5),
    edge: (after: number) => left + step * after,
    tape: {
      top: y.top + (pages ? v.pick(-24, -22) : v.pick(14, 12)),
      bottom: y.bottom + (pages ? v.pick(48, 46) : v.pick(14, 12)),
    },
    pages: { top: y.top + v.pick(58, 58), bottom: y.bottom - v.pick(34, 34) },
    record: { w: v.pick(176, 98), h: pages ? v.pick(60, 48) : v.pick(78, 58) },
    page: { w: v.pick(150, 92), h: v.pick(46, 40) },
    shelf: { x: left + (step * SLOTS) / 2, w: step * SLOTS + v.pick(20, 4) },
  };
}

export function TimelinesAndRewindScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const orderText = (n: number) => (ko ? `주문 ${n}` : `order ${n}`);

  return (
    <ScenePlayer
      title={ko ? "갈라진 로그와 되감기" : "A split log and rewinding"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SplitState, v) => {
        const L = layout(v, s.pages !== null);
        const up = { from: L.gap.bottom - 2, to: L.gap.top - v.pick(18, 16) };
        /** 이 단계에 아래 서버에서 올라온 기록인가 */
        const arrives = (slot: number, line: 1 | 2) =>
          s.act.kind === "crossing" ? s.act.slot === slot : s.act.kind === "copy" && line === 2;
        const server = (where: "top" | "bottom", n: NodeView) => {
          const name = NODE_NAMES[locale][n.name];
          return [
            <Zone
              key={`zone-${where}`}
              {...L.zone}
              y={L.y[where]}
              size={v.pick(18, 13)}
              on={!n.on}
              tone={n.on ? undefined : "danger"}
              label={n.on ? name : `${name}${ko ? ": 꺼짐" : ": off"}`}
            />,
            <Shelf key={`shelf-${where}`} {...L.shelf} y={L.tape[where] + L.record.h / 2 + 5} />,
            ...n.log.map((e, slot) => (
              <Block
                key={`${where}-order-${e.order}`}
                x={L.at(slot)}
                y={L.tape[where]}
                {...L.record}
                size={v.pick(22, 15)}
                depth={v.pick(9, 5)}
                mono={false}
                from={
                  where === "top" && arrives(slot, e.line)
                    ? { x: L.at(slot), y: L.tape.bottom }
                    : undefined
                }
                tone={LINE_TONE[e.line]}
                label={orderText(e.order)}
                sub={ko ? `타임라인 ${e.line}` : `timeline ${e.line}`}
              />
            )),
            ...(s.pages
              ? n.log.map((e, slot) => (
                  <Block
                    key={`${where}-page-${slot}`}
                    x={L.at(slot)}
                    y={L.pages[where]}
                    {...L.page}
                    size={v.pick(17, 13)}
                    depth={v.pick(6, 4)}
                    mono={false}
                    tone={where === "top" && s.pages?.changed.includes(slot) ? "focus" : "idle"}
                    label={
                      ko
                        ? `페이지 ${slot + 1}: ${e.order}`
                        : `${v.narrow ? "pg" : "page"} ${slot + 1}: ${e.order}`
                    }
                  />
                ))
              : []),
          ];
        };
        const act = s.act;
        return [
          ...server("top", s.top),
          ...server("bottom", s.bottom),
          s.split === null ? null : (
            <Wire
              key="split"
              from={{ x: L.edge(s.split), y: L.y.top - v.pick(58, 58) }}
              to={{ x: L.edge(s.split), y: L.y.bottom + v.pick(84, 82) }}
              tone="danger"
              active
              broken
            />
          ),
          s.split === null ? null : (
            <Pill
              key="split-text"
              x={L.edge(s.split)}
              y={v.cy}
              size={v.pick(17, 12)}
              text={ko ? "갈라진 곳" : "the split"}
              tone="danger"
            />
          ),
          s.pages?.checkpoint ? (
            <Wire
              key="checkpoint"
              from={{ x: L.edge(s.pages.checkpoint), y: L.y.top - v.pick(58, 58) }}
              to={{ x: L.edge(s.pages.checkpoint), y: v.cy }}
              tone="teal"
              active
              broken
            />
          ) : null,
          s.pages?.checkpoint ? (
            <Pill
              key="checkpoint-text"
              x={L.edge(s.pages.checkpoint)}
              y={v.cy}
              size={v.pick(17, 12)}
              text={ko ? "체크포인트" : "checkpoint"}
              tone="teal"
            />
          ) : null,
          act.kind === "compare" ? (
            <Wire
              key="compare"
              from={{ x: L.at(act.slot), y: L.tape.top + L.record.h / 2 + v.pick(22, 18) }}
              to={{ x: L.at(act.slot), y: L.tape.bottom - L.record.h / 2 - v.pick(14, 10) }}
              tone="danger"
              active
            />
          ) : null,
          act.kind === "compare" ? (
            <Cross key="compare-cross" x={L.at(act.slot)} y={v.cy} r={v.pick(18, 13)} />
          ) : null,
          ...(act.kind === "files"
            ? (["top", "bottom"] as const).map((where, i) => (
                <Say
                  key={`file-${where}`}
                  x={L.at(0) - L.record.w / 2}
                  y={L.y[where] + v.pick(80, 78)}
                  size={v.pick(18, 13)}
                  anchor="start"
                  mono
                  tone={i === 0 ? "active" : "violet"}
                  text={`0000000${i + 1}0000000000000003`}
                />
              ))
            : []),
          act.kind === "history" ? (
            <Wire
              key="history"
              from={{ x: L.at(0), y: up.from }}
              to={{ x: L.at(0), y: up.to }}
              tone="teal"
              active
              arrow
            />
          ) : null,
          act.kind === "history" ? (
            <Pill
              key="history-text"
              x={L.at(0) + v.pick(76, 46)}
              y={v.cy}
              size={v.pick(17, 12)}
              text={ko ? "이력 파일" : "history"}
              tone="teal"
            />
          ) : null,
          act.kind === "crossing" ? (
            <Wire
              key={`cross-${act.slot}`}
              from={{ x: L.at(act.slot), y: up.from }}
              to={{ x: L.at(act.slot), y: up.to }}
              tone={act.slot < (s.split ?? 0) ? "active" : "violet"}
              active
              arrow
            />
          ) : null,
          act.kind === "refused" ? (
            <Wire
              key="refused"
              from={{ x: L.at(2), y: up.from }}
              to={{ x: L.at(2), y: up.to + v.pick(10, 8) }}
              tone="danger"
              active
              arrow
              broken
            />
          ) : null,
          act.kind === "refused" ? (
            <Cross key="refused-cross" x={L.at(2)} y={v.cy} r={v.pick(15, 11)} />
          ) : null,
          ...(act.kind === "copy"
            ? act.slots.map((slot) => (
                <Wire
                  key={`copy-${slot}`}
                  from={{ x: L.at(slot) + v.pick(-30, 0), y: up.from }}
                  to={{ x: L.at(slot) + v.pick(-30, 0), y: up.to + v.pick(10, 8) }}
                  tone="focus"
                  active
                  arrow
                />
              ))
            : []),
          ...(act.kind === "copy"
            ? s.top.log.flatMap((e, slot) =>
                e.line === 2
                  ? [
                      <Wire
                        key={`copy-log-${slot}`}
                        from={{ x: L.at(slot) + v.pick(30, 34), y: up.from }}
                        to={{ x: L.at(slot) + v.pick(30, 34), y: up.to + v.pick(10, 8) }}
                        tone="violet"
                        active
                        arrow
                      />,
                    ]
                  : [],
              )
            : []),
        ];
      }}
    </ScenePlayer>
  );
}
