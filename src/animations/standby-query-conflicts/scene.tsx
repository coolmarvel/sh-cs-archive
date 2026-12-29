"use client";

// 위가 주 서버, 아래가 대기 서버다. 표에는 A 줄의 버전이, 로그에는 기록이 놓인다. 보라가 대기 서버의 긴 질의다.
// 넓은 화면은 표와 로그를 나란히, 좁은 화면은 두 줄로 놓는다. 좁을 때는 두 로그가 서로 마주 본다 (DB-008).
import {
  Block,
  Pill,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ConflictState, type Turn } from "./frames";
import type { Entry, Table, VersionLook } from "./replay";

const VERSION_TONE: Record<VersionLook, Tone> = {
  current: "teal",
  old: "idle",
  cleaned: "ghost",
  added: "teal",
};
const TURN_TONE: Record<Turn, Tone> = { replayed: "done", held: "focus", behind: "active" };

function layout(v: StageView) {
  const y = { primary: v.pick(140, 112), standby: v.pick(400, 348) };
  const zoneH = v.pick(200, 196);
  return {
    y,
    zoneH,
    gap: { top: y.primary + zoneH / 2, bottom: y.standby - zoneH / 2 },
    table: { primary: v.pick(160, 74), standby: v.pick(416, 396) },
    log: { primary: v.pick(160, 152), standby: v.pick(416, 306) },
    query: { x: v.pick(136, 70), w: v.pick(148, 100) },
    version: (i: number) => ({ x: v.pick([318, 442], [198, 314])[i], w: v.pick(108, 96) }),
    record: (i: number) => ({ x: v.pick([606, 722, 838], [82, 200, 318])[i], w: v.pick(102, 104) }),
    shelf: { x: v.pick(722, 197), w: v.pick(364, 350) },
    h: v.pick(76, 48),
    size: v.pick(24, 15),
    depth: v.pick(9, 5),
  };
}

export function StandbyQueryConflictsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const entry = (e: Entry) =>
    e.kind === "cleanup" ? (ko ? "청소" : "cleanup") : e.kind === "alter" ? "ALTER" : e.text;
  const versionName: Record<VersionLook, string> = ko
    ? { current: "지금 값", old: "옛 버전", cleaned: "치움", added: "더함" }
    : { current: "current", old: "old", cleaned: "cleared", added: "added" };
  const turnName: Record<Turn, string> = ko
    ? { replayed: "다시 함", held: "멈춤", behind: "기다림" }
    : { replayed: "replayed", held: "held", behind: "waiting" };

  return (
    <ScenePlayer
      title={ko ? "대기 서버의 질의와 다시 하기" : "Queries and replay on a standby"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ConflictState, v) => {
        const L = layout(v);
        const table = (where: "primary" | "standby", rows: Table) =>
          rows.map((r, i) => (
            <Block
              key={`${where}-version-${i}`}
              {...L.version(i)}
              y={L.table[where]}
              h={L.h}
              size={L.size}
              depth={L.depth}
              tone={VERSION_TONE[r.look]}
              label={r.text}
              sub={versionName[r.look]}
            />
          ));
        const { look, reading, text } = s.query;
        const queryText = {
          running: ko ? `${text} 읽는 중` : `reading ${text}`,
          canceled: ko ? "취소됨" : "canceled",
          done: ko ? "끝남" : "finished",
        }[look];
        const queryBox = {
          x: L.query.x,
          w: L.query.w,
          h: L.h,
          size: v.pick(22, 15),
          depth: L.depth,
        };
        const top = L.table.standby - L.h / 2;
        return [
          <Zone
            key="zone-primary"
            x={v.cx}
            y={L.y.primary}
            w={v.pick(880, 376)}
            h={L.zoneH}
            size={v.pick(18, 13)}
            label={ko ? "주 서버" : "primary"}
          />,
          <Zone
            key="zone-standby"
            x={v.cx}
            y={L.y.standby}
            w={v.pick(880, 376)}
            h={L.zoneH}
            size={v.pick(18, 13)}
            label={ko ? "대기 서버" : "standby"}
          />,
          <Shelf key="shelf-primary" {...L.shelf} y={L.log.primary + L.h / 2 + 5} />,
          <Shelf key="shelf-standby" {...L.shelf} y={L.log.standby + L.h / 2 + 5} />,
          ...table("primary", s.primary),
          ...table("standby", s.standby),
          s.known ? (
            <Block
              key="known"
              {...queryBox}
              y={L.table.primary}
              from={{ x: L.query.x, y: L.table.standby }}
              tone="violet"
              mono={false}
              label={ko ? "긴 질의" : "long query"}
              sub={ko ? "대기 서버에 있음" : "on the standby"}
            />
          ) : null,
          s.telling ? (
            <Wire
              key="telling"
              from={{ x: L.query.x, y: L.gap.bottom + v.pick(8, 6) }}
              to={{ x: L.query.x, y: L.gap.top - v.pick(20, 6) }}
              tone="violet"
              active
              arrow
            />
          ) : null,
          s.telling ? (
            <Pill
              key="telling-text"
              x={L.query.x + v.pick(64, 46)}
              y={(L.gap.top + L.gap.bottom) / 2}
              size={v.pick(17, 12)}
              text={ko ? "알림" : "feedback"}
              tone="violet"
            />
          ) : null,
          <Block
            key="query"
            {...queryBox}
            y={L.table.standby}
            tone={look === "canceled" ? "danger" : look === "done" ? "done" : "violet"}
            mono={false}
            label={ko ? "긴 질의" : "long query"}
            sub={queryText}
          />,
          reading === null ? null : (
            <Wire
              key="reading"
              from={
                reading === 0
                  ? { x: L.query.x + L.query.w / 2 + L.depth, y: L.table.standby }
                  : { x: L.query.x + 20, y: top - 6 }
              }
              bend={
                reading === 0
                  ? undefined
                  : [
                      { x: L.query.x + 20, y: top - v.pick(30, 19) },
                      { x: L.version(reading).x, y: top - v.pick(30, 19) },
                    ]
              }
              to={
                reading === 0
                  ? { x: L.version(0).x - L.version(0).w / 2, y: L.table.standby }
                  : { x: L.version(reading).x, y: top - 4 }
              }
              tone="violet"
              active
              arrow
            />
          ),
          ...s.log.flatMap((e, i) => {
            const box = { ...L.record(i), h: L.h, size: L.size, depth: L.depth };
            const turn = s.turns[i];
            return [
              <Block key={`log-${i}`} {...box} y={L.log.primary} label={entry(e)} />,
              turn ? (
                <Block
                  key={`copy-${i}`}
                  {...box}
                  y={L.log.standby}
                  from={{ x: box.x, y: L.log.primary }}
                  tone={TURN_TONE[turn]}
                  label={entry(e)}
                  sub={turnName[turn]}
                />
              ) : null,
            ];
          }),
          s.crossing === null ? null : (
            <Wire
              key={`cross-${s.crossing}`}
              from={{ x: L.record(s.crossing).x, y: L.gap.top - v.pick(20, 20) }}
              to={{ x: L.record(s.crossing).x, y: L.gap.bottom + v.pick(8, 6) }}
              tone="active"
              active
              arrow
            />
          ),
        ];
      }}
    </ScenePlayer>
  );
}
