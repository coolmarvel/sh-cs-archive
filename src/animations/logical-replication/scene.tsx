"use client";

// 위가 보내는 쪽, 아래가 받는 쪽이다. 칸마다 왼쪽이 계좌 표, 오른쪽이 로그 기록과 줄의 변경이다.
// 변경은 같은 상자가 위에서 아래로 옮겨 간다 (DB-008).
import {
  Block,
  Cross,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  drawTables,
  tableWidth,
  type Cell,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { describe, scenarios, type LogicalState } from "./frames";
import type { Change, RowLook, Table } from "./row-changes";

const ROW_TONE: Record<RowLook, Tone> = { same: "idle", local: "focus", applied: "done" };

function layout(v: StageView) {
  const y = { sender: v.pick(140, 112), receiver: v.pick(400, 348) };
  const h = v.pick(200, 196);
  const zone = { x: v.cx, w: v.pick(880, 376), h };
  const size = v.pick(20, 16);
  const x = v.pick(660, 288);
  return {
    y,
    zone,
    size,
    left: v.pick(76, 22),
    top: (where: "sender" | "receiver") => y[where] - v.pick(68, 64),
    cols: v.pick([90, 116, 96], [46, 58, 48]),
    change: { w: v.pick(330, 178), h: v.pick(62, 52) },
    /** 0 이 먼저 갈 자리(아래), 1 이 그 뒤(위) */
    slot: (where: "sender" | "receiver", i: number) => ({
      x,
      y: y[where] + v.pick([54, -22], [56, -8])[i],
    }),
    wire: {
      from: { x, y: y.sender + h / 2 - v.pick(6, 4) },
      to: { x, y: y.receiver - h / 2 + v.pick(16, 12) },
    },
  };
}

export function LogicalReplicationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const changeText = (c: Change) => {
    const value = `${c.balance}${c.note ? `, ${c.note}` : ""}`;
    if (c.kind === "insert")
      return ko ? `계좌 ${c.id} 넣기: ${value}` : `add account ${c.id}: ${value}`;
    return ko ? `계좌 ${c.id} 고치기: ${value}` : `set account ${c.id}: ${value}`;
  };

  return (
    <ScenePlayer
      title={ko ? "줄의 변경만 보내는 복제" : "Replication that sends row changes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: LogicalState, v) => {
        const L = layout(v);
        const table = (where: "sender" | "receiver", t: Table): CellTable => {
          const heads = ko ? ["계좌", "잔액", "메모"] : ["account", "balance", "note"];
          const cols = heads
            .slice(0, t.note ? 3 : 2)
            .map((label, i) => ({ id: `c${i}`, label, w: L.cols[i], key: i === 0 }));
          return {
            key: where,
            x: L.left + tableWidth(cols, L.size) / 2,
            top: L.top(where),
            size: L.size,
            cols,
            rows: t.rows.map((r) => {
              const cell = (name: string, text?: string): Cell => ({
                key: `${where}-${r.id}-${name}`,
                text,
                tone: ROW_TONE[r.look],
              });
              return [
                cell("id", String(r.id)),
                cell("balance", String(r.balance)),
                ...(t.note ? [cell("note", r.note)] : []),
              ];
            }),
          };
        };
        const change = (c: Change, where: "sender" | "receiver", i: number) => (
          <Block
            key={`change-${c.id}`}
            {...L.slot(where, i)}
            {...L.change}
            size={v.pick(20, 14)}
            depth={v.pick(8, 5)}
            mono={false}
            tone={where === "sender" && s.stuck && i === 0 ? "danger" : "violet"}
            from={s.log && where === "sender" ? L.slot("sender", 1) : undefined}
            label={changeText(c)}
            sub={ko ? "줄의 변경" : "row change"}
          />
        );
        return [
          <Zone
            key="zone-sender"
            {...L.zone}
            y={L.y.sender}
            size={v.pick(18, 13)}
            label={ko ? "보내는 쪽" : "publisher"}
          />,
          <Zone
            key="zone-receiver"
            {...L.zone}
            y={L.y.receiver}
            size={v.pick(18, 13)}
            label={ko ? "받는 쪽" : "subscriber"}
          />,
          ...drawTables([table("sender", s.sender), table("receiver", s.receiver)]),
          s.log ? (
            <Block
              key="log"
              {...L.slot("sender", 1)}
              {...L.change}
              size={v.pick(20, 14)}
              depth={v.pick(8, 5)}
              mono={false}
              tone="idle"
              label={
                ko
                  ? `페이지 ${s.log.page}, ${s.log.slot}번째 자리`
                  : `page ${s.log.page}, slot ${s.log.slot}`
              }
              sub={ko ? "로그 기록" : "log record"}
            />
          ) : null,
          ...s.queue.map((c, i) => change(c, "sender", i)),
          ...s.arrived.map((c, i) => change(c, "receiver", i)),
          s.stuck || s.crossing ? (
            <Wire
              key="wire"
              {...L.wire}
              tone={s.stuck ? "danger" : "violet"}
              active
              arrow
              broken={s.stuck}
            />
          ) : null,
          s.stuck ? <Cross key="stuck" x={L.wire.from.x} y={v.cy} r={v.pick(15, 11)} /> : null,
        ];
      }}
    </ScenePlayer>
  );
}
