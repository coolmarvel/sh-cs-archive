"use client";

// 격리 수준의 이름 (DB-004). 위에서 아래로 수준, 왼쪽에서 오른쪽으로 현상이다. 막대가 덮은 칸이 그 수준이 막는 현상이다.
// 파란 구역이 이번에 보는 수준, 초록 막대가 막는 현상, 청록 막대가 표준이 시킨 것보다 더 막는 현상,
// 빨강이 실제로 생기는 현상, 점선 칸이 막으라고 하지 않았거나 아직 보지 않은 현상이다.
import { Block, ScenePlayer, Zone } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Level, type NamesState, type Problem } from "./frames";

const NAME: Readonly<Record<Level, string>> = {
  RU: "READ UNCOMMITTED",
  RC: "READ COMMITTED",
  RR: "REPEATABLE READ",
  S: "SERIALIZABLE",
  PG_RC: "PostgreSQL: READ COMMITTED",
  MY_RR: "MySQL: REPEATABLE READ",
  PG_RR: "PostgreSQL: REPEATABLE READ",
};

function draw(s: NamesState, v: StageView, ko: boolean) {
  const label: Record<Problem, string> = ko
    ? {
        dirty: "더티 읽기",
        nonrepeatable: v.pick("반복 불가능한 읽기", "반복 불가능"),
        phantom: "팬텀",
        lost: "갱신 손실",
        skew: "쓰기 스큐",
      }
    : {
        dirty: "dirty read",
        nonrepeatable: v.pick("nonrepeatable read", "nonrepeatable"),
        phantom: "phantom",
        lost: "lost update",
        skew: "write skew",
      };
  const zone = { w: v.pick(860, 376), h: v.pick(104, 98) };
  const step = zone.h + v.pick(12, 10);
  const inner = zone.w - v.pick(44, 28);
  const cell = inner / s.columns.length;
  const left = v.cx - inner / 2;
  const mid = (from: number, to: number) => left + ((from + to) / 2) * cell;
  const h = v.pick(50, 42);
  return s.rows.map((row, i) => {
    const y = v.cy + (i - (s.rows.length - 1) / 2) * step;
    const at = y + v.pick(15, 12);
    const now = s.now === row.level;
    const stopped = row.stops?.length ?? 0;
    const asked = stopped - row.extra;
    const bar = (key: string, from: number, to: number, tone: "done" | "teal") => (
      <Block
        key={key}
        x={mid(from, to) - 2}
        y={at}
        w={(to - from) * cell - v.pick(16, 10)}
        h={h}
        depth={v.pick(9, 6)}
        size={v.pick(18, 12.5)}
        mono={false}
        tone={tone}
        lift={now}
        label={s.columns
          .slice(from, to)
          .map((p) => label[p])
          .join(", ")}
      />
    );
    return [
      <Zone
        key={`zone-${row.level}`}
        x={v.cx}
        y={y}
        w={zone.w}
        h={zone.h}
        label={NAME[row.level]}
        on={now}
        tone="active"
        size={v.pick(17, 12.5)}
      />,
      asked > 0 ? bar(`asked-${row.level}`, 0, asked, "done") : null,
      row.extra > 0 ? bar(`extra-${row.level}`, asked, stopped, "teal") : null,
      ...s.columns
        .slice(stopped)
        .map((p, k) => (
          <Block
            key={`open-${row.level}-${p}`}
            x={mid(stopped + k, stopped + k + 1) - 2}
            y={at}
            w={cell - v.pick(16, 10)}
            h={h}
            size={v.pick(17, 12)}
            mono={false}
            tone={row.happens ? "danger" : "ghost"}
            label={label[p]}
          />
        )),
    ];
  });
}

export function IsolationLevelNamesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "수준의 이름과 실제로 막는 것" : "The names of the levels and what they stop"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
