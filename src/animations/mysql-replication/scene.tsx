"use client";

// 위가 보내는 쪽, 아래가 받는 쪽이다. 왼쪽이 계좌 표(지금 읽으면 나오는 값), 오른쪽 끝이 바이너리 로그와 릴레이 로그다.
// 그 사이에는 첫 그림에서 리두 로그가, 뒤의 두 그림에서 앱이 받은 답과 기다린 시간이 놓인다 (DB-008).
import {
  Block,
  Cross,
  Gauge,
  Pill,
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
import type { RowLook, Table } from "@/animations/logical-replication/row-changes";
import { LIMIT, type Entry } from "./binlog";
import { describe, scenarios, type MysqlState } from "./frames";

const ROW_TONE: Record<RowLook, Tone> = { same: "idle", local: "focus", applied: "done" };
type Side = "source" | "replica";

function layout(v: StageView) {
  const y = { source: v.pick(140, 112), replica: v.pick(400, 348) };
  const h = v.pick(200, 196);
  const x = v.pick(764, 288);
  return {
    y,
    x,
    zone: { x: v.cx, w: v.pick(880, 376), h },
    size: v.pick(20, 16),
    left: v.pick(76, 22),
    top: (side: Side) => y[side] - v.pick(68, 64),
    cols: v.pick([90, 116, 96], [46, 58, 48]),
    /** 로그의 기록. 0 이 먼저 적힌 것(위) */
    record: { w: v.pick(262, 178), h: v.pick(62, 45) },
    slot: (side: Side, i: number) => ({
      x,
      y: y[side] + v.pick([-22, 54], side === "source" ? [10, 62] : [-20, 34])[i],
    }),
    redo: {
      x: v.pick(512, 288),
      y: y.source - v.pick(22, 42),
      w: v.pick(214, 178),
      h: v.pick(62, 45),
    },
    app: { x: v.pick(512, 227), y: y.source - v.pick(34, 42) },
    clock: {
      x: v.pick(512, 343),
      y: y.source + v.pick(36, -36),
      w: v.pick(190, 70),
      h: v.pick(18, 12),
    },
    gap: { top: y.source + h / 2, bottom: y.replica - h / 2 },
  };
}

export function MysqlReplicationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const entryText = (e: Entry) => {
    if (e.kind === "note") return ko ? "메모 열 더하기" : "add a note column";
    return ko ? `계좌 ${e.id} 고치기: ${e.balance}` : `set account ${e.id}: ${e.balance}`;
  };
  const answer = (app: NonNullable<MysqlState["app"]>) =>
    ko
      ? { asks: "앱: 확정 부탁", waits: "앱: 기다림", told: "앱: 확정했다" }[app]
      : { asks: "app: commit?", waits: "app: waiting", told: "app: committed" }[app];

  return (
    <ScenePlayer
      title={ko ? "바이너리 로그로 하는 복제" : "Replication with the binary log"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MysqlState, v) => {
        const L = layout(v);
        const look = { size: v.pick(20, 14), depth: v.pick(8, 5), mono: false };
        const table = (side: Side, t: Table): CellTable => {
          const heads = ko ? ["계좌", "잔액", "메모"] : ["account", "balance", "note"];
          const cols = heads
            .slice(0, t.note ? 3 : 2)
            .map((label, i) => ({ id: `c${i}`, label, w: L.cols[i], key: i === 0 }));
          return {
            key: side,
            x: L.left + tableWidth(cols, L.size) / 2,
            top: L.top(side),
            size: L.size,
            cols,
            rows: t.rows.map((r) => {
              const cell = (name: string, text?: string): Cell => ({
                key: `${side}-${r.id}-${name}`,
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
        const cut = !s.replicaOn && s.binlog.length > s.relay.length;
        const down = {
          from: { x: L.x, y: L.gap.top - v.pick(6, 4) },
          to: { x: L.x, y: L.gap.bottom + v.pick(16, 12) },
        };
        const sender = {
          semi: ko ? "보내는 쪽: 반동기" : "source: semisynchronous",
          async: ko ? "보내는 쪽: 비동기" : "source: asynchronous",
          plain: ko ? "보내는 쪽" : "source",
        }[s.mode ?? "plain"];
        const receiver = ko ? "받는 쪽" : "replica";
        return [
          <Zone
            key="zone-source"
            {...L.zone}
            y={L.y.source}
            size={v.pick(18, 13)}
            label={sender}
          />,
          <Zone
            key="zone-replica"
            {...L.zone}
            y={L.y.replica}
            size={v.pick(18, 13)}
            tone={s.replicaOn ? undefined : "danger"}
            on={!s.replicaOn}
            label={s.replicaOn ? receiver : `${receiver}: ${ko ? "꺼짐" : "off"}`}
          />,
          ...drawTables([table("source", s.source), table("replica", s.replica)]),
          s.redo === null ? null : (
            <Block
              key="redo"
              {...L.redo}
              {...look}
              tone="idle"
              label={ko ? `페이지 ${s.redo}의 변경` : `change to page ${s.redo}`}
              sub={ko ? "리두 로그" : "redo log"}
            />
          ),
          ...s.binlog.map((e, i) => (
            <Block
              key={`binlog-${i}`}
              {...L.slot("source", i)}
              {...L.record}
              {...look}
              tone={s.risk ? "danger" : "violet"}
              label={entryText(e)}
              sub={ko ? "바이너리 로그" : "binary log"}
            />
          )),
          ...s.relay.map((e, i) => (
            <Block
              key={`relay-${i}`}
              {...L.slot("replica", i)}
              {...L.record}
              {...look}
              tone="violet"
              from={L.slot("source", i)}
              label={entryText(e)}
              sub={ko ? "릴레이 로그" : "relay log"}
            />
          )),
          s.app ? (
            <Pill
              key="app"
              {...L.app}
              size={v.pick(18, 13)}
              text={answer(s.app)}
              tone={({ asks: "active", waits: "focus", told: "done" } as const)[s.app]}
            />
          ) : null,
          s.only ? (
            <Pill
              key="only"
              x={v.pick(L.clock.x, 341)}
              y={v.pick(L.clock.y, L.app.y)}
              size={v.pick(17, 12)}
              text={ko ? v.pick("여기에만 있음", "여기에만") : "only here"}
              tone="danger"
            />
          ) : null,
          s.waited === null ? null : (
            <Gauge
              key="clock"
              {...L.clock}
              value={s.waited / LIMIT}
              tone={s.waited < LIMIT ? "focus" : "danger"}
              size={v.pick(17, 12)}
              label={ko ? `${s.waited}초 / ${LIMIT}초` : `${s.waited} s / ${LIMIT} s`}
            />
          ),
          s.crossing || cut ? (
            <Wire key="down" {...down} tone={cut ? "danger" : "violet"} active arrow broken={cut} />
          ) : null,
          cut ? <Cross key="cut" x={L.x} y={v.cy} r={v.pick(15, 11)} /> : null,
          s.answering ? (
            <Wire key="up" from={down.to} to={down.from} tone="done" active arrow />
          ) : null,
          s.answering ? (
            <Pill
              key="answer"
              x={L.x + v.pick(70, 46)}
              y={v.cy}
              size={v.pick(17, 12)}
              text={ko ? "적었다" : "written"}
              tone="done"
            />
          ) : null,
        ];
      }}
    </ScenePlayer>
  );
}
