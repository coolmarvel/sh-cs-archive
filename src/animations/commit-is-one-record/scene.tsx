"use client";

// 왼쪽(좁은 화면에서는 위)이 표의 한 페이지, 오른쪽 위(아래 왼쪽)가 상태표, 그 아래(아래 오른쪽)가 지금 일하는 쪽이다.
// 초록이 확정과 보이는 줄, 주황이 하는 중, 빨강이 되돌림, 흐린 것이 보이지 않는 줄이다 (DB-005).
import { Block, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  FATE_TONE,
  drawPage,
  drawTiles,
  fateText,
  pageLayout,
} from "../row-versions/version-actors";
import { describe, scenarios, type RecordState } from "./frames";

function draw(s: RecordState, v: StageView, ko: boolean) {
  const shape = {
    slots: 4,
    x: v.pick(278, 200),
    y: v.pick(296, 184),
    third: s.marks ? (ko ? "표시" : "mark") : null,
  };
  const L = pageLayout(v, shape);
  const table = {
    x: v.pick(734, 126),
    y: v.pick(174, 389),
    w: v.pick(380, 218),
    h: v.pick(208, 104),
  };
  const actor = {
    x: v.pick(734, 309),
    y: v.pick(396, 389),
    w: v.pick(200, 122),
    h: v.pick(92, 76),
  };
  const { who, doing } = s.actor;
  const n = Object.values(s.seen).filter(Boolean).length;
  const act = {
    added: ko ? "네 줄을 넣음" : "added 4 rows",
    reads: ko ? `${n}줄 보임` : n ? `sees ${n} rows` : "sees no rows",
    commits: ko ? "확정" : "commits",
    undoes: ko ? "되돌림" : "rolls back",
    looks: ko ? "찾아봄" : "looks it up",
    marks: ko ? "표시함" : "leaves marks",
    rests: ko ? "쉼" : "idle",
  }[doing];
  const actTone: Tone =
    doing === "commits"
      ? "done"
      : doing === "undoes"
        ? "danger"
        : doing === "added"
          ? "focus"
          : doing === "rests"
            ? "idle"
            : "active";
  const toTable = s.table === "changed" || doing === "looks";
  const toPage = doing === "reads" || doing === "marks";
  return [
    drawPage(
      v,
      shape,
      s.rows.map((r) => ({
        slot: r.slot,
        value: `${r.name} ${r.value}`,
        born: String(r.born),
        third: r.mark ? fateText(r.mark, ko) : null,
      })),
      (slot) => {
        const seen = s.seen[slot];
        const now = s.touched.includes(slot);
        const row = s.rows.find((r) => r.slot === slot)!;
        return {
          tone: seen ? "done" : "idle",
          lift: now && seen === true,
          dim: seen === false,
          born: now && doing === "looks" ? { tone: "active", lift: true } : undefined,
          third: row.mark
            ? { tone: FATE_TONE[row.mark], lift: now && doing === "marks" }
            : undefined,
        };
      },
      ko,
    ),
    drawTiles(
      v,
      "table",
      table,
      ko ? "상태표" : "status table",
      s.fates.map((f) => ({
        key: String(f.id),
        label: String(f.id),
        sub: fateText(f.fate, ko),
        tone: FATE_TONE[f.fate],
        lift: f.id === 12 && s.table !== null,
      })),
      { w: v.pick(140, 88), h: v.pick(82, 52), gap: v.pick(24, 12) },
      s.table === "changed"
        ? FATE_TONE[s.fates[1].fate]
        : s.table === "asked"
          ? "active"
          : undefined,
    ),
    toTable && !v.narrow ? (
      <Wire
        key="to-table"
        from={{ x: actor.x, y: actor.y - actor.h / 2 - 16 }}
        to={{ x: actor.x, y: table.y + table.h / 2 + 6 }}
        tone={actTone}
        active
        arrow
      />
    ) : null,
    toPage && !v.narrow ? (
      <Wire
        key="to-page"
        from={{ x: actor.x - actor.w / 2 - 8, y: actor.y }}
        to={{ x: L.zone.x + L.zone.w / 2 + 6, y: actor.y }}
        tone={actTone}
        active
        arrow
      />
    ) : null,
    <Block
      key="actor"
      {...actor}
      depth={v.pick(12, 7)}
      mono={false}
      size={v.pick(28, 19)}
      tone={actTone}
      label={who}
      sub={act}
      lift={doing !== "rests" && doing !== "added"}
    />,
  ];
}

export function CommitIsOneRecordScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "상태표의 칸 하나로 끝나는 확정" : "A commit is one entry in the status table"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
