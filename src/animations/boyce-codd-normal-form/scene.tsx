"use client";

// 제3정규형이 봐주는 되풀이 (DB-009). 머리글이 보라인 열이 키에 드는 열, 파랑이 지금 보는 규칙과 칸, 남색이 지금 보지 않는 규칙,
// 빨강이 또 적은 칸과 깨진 규칙과 거절된 줄, 청록이 떼어 내거나 따로 적은 칸, 주황이 방금 넣거나 고친 칸, 초록이 지켜지는 규칙이다.
import { Block, Cross, Pill, ScenePlayer, Wire } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  cellAt,
  drawTables,
  tableHeight,
  tableWidth,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { say } from "@/animations/update-anomalies/ledger";
import {
  LESSONS,
  cellKey,
  describe,
  partsOf,
  scenarios,
  type BcnfState,
  type Col,
  type Part,
  type PartName,
} from "./frames";

type Shape = Omit<CellTable, "rows">;
/** 한국어, 영어, 넓은 화면의 폭, 좁은 화면의 폭 */
const HEAD: Record<Col, [string, string, number, number]> = {
  student: ["학생", "student", 112, 62],
  subject: ["과목", "subject", 112, 62],
  teacher: ["선생님", "teacher", 112, 60],
};
const TITLE: Record<PartName, [string, string]> = {
  classes: ["수강 표", "classes"],
  pairs: ["학생과 선생님", "who teaches whom"],
  teachers: ["선생님 표", "teachers"],
  joined: ["다시 이은 결과", "joined again"],
};
/** 표마다 잡아 둘 줄 수 */
const ROWS = 5;

function draw(s: BcnfState, v: StageView, ko: boolean) {
  const size = v.pick(23, 14);
  const rule = v.pick(48, 34);
  const body = tableHeight(ROWS, size);
  const pill = v.pick(48, 34);
  const start = v.cy - (rule + v.pick(26, 16) + body + pill) / 2;
  const top = start + rule + v.pick(26, 16);

  const shape = (parts: readonly Part[]): Shape[] => {
    const cols = (p: Part) =>
      p.cols.map((c) => ({
        id: c,
        label: HEAD[c][ko ? 0 : 1],
        w: v.pick(HEAD[c][2], HEAD[c][3]),
        key: p.keys.includes(c),
      }));
    const widths = parts.map((p) => tableWidth(cols(p), size));
    const gap = v.pick(130, 38);
    let x = v.cx - (widths.reduce((a, w) => a + w, 0) + gap * (parts.length - 1)) / 2;
    return parts.map((p, i) => {
      const at = x + widths[i] / 2;
      x += widths[i] + gap;
      return {
        key: p.name,
        title: TITLE[p.name][ko ? 0 : 1],
        x: at,
        top,
        size,
        cols: cols(p),
      };
    });
  };
  const place = (state: Pick<BcnfState, "view" | "rows" | "refused" | "allKeys">) => {
    const parts = partsOf(state);
    const shapes = shape(parts);
    return new Map<string, Point>(
      parts.flatMap((p, i) =>
        p.rows.flatMap((r, y) =>
          p.cols.map(
            (c, x) => [cellKey(state.view, p.name, c, r.id), cellAt(shapes[i], y, x)] as const,
          ),
        ),
      ),
    );
  };
  const parts = partsOf(s);
  const shapes = shape(parts);
  const now = place(s);
  // 표를 나누면 수강 표에서, 다시 이으면 나눈 두 표에서 칸이 나온다
  const before =
    s.view === "split"
      ? place({ view: "one", rows: LESSONS, refused: null, allKeys: false })
      : s.view === "joined"
        ? place({ ...s, view: "split" })
        : null;
  /** 칸이 나오는 자리. 다시 이을 때 여러 번 적히는 칸은 같은 선생님이 적힌 칸에서 나온다. 새로 넣는 줄은 제자리에서 나타난다 */
  const origin = (c: Col, id: number): Point | undefined => {
    const row = s.rows.find((r) => r.id === id);
    const twin = s.view === "joined" ? s.rows.find((r) => r.teacher === row?.teacher) : undefined;
    return before?.get(`${c}-${id}`) ?? (twin && before?.get(`${c}-${twin.id}`));
  };
  const tables: CellTable[] = shapes.map((t, i) => ({
    ...t,
    rows: parts[i].rows.map((r) =>
      parts[i].cols.map((c) => {
        const key = cellKey(s.view, parts[i].name, c, r.id);
        const tone = s.tones[key];
        return { key, text: say(r[c], ko), tone, lift: tone === "focus", from: origin(c, r.id) };
      }),
    ),
  }));

  const name = (c: Col) => HEAD[c][ko ? 0 : 1];
  const rules: { key: string; text: string; tone: Tone; w: number }[] = [
    {
      key: "rule-pair",
      text: `(${name("student")}, ${name("subject")}) -> ${name("teacher")}`,
      tone: s.rules.pair,
      w: v.pick(350, 216),
    },
    {
      key: "rule-teacher",
      text: `${name("teacher")} -> ${name("subject")}`,
      tone: s.rules.teacher,
      w: v.pick(230, 142),
    },
  ];
  const between = v.pick(28, 12);
  const left = v.cx - (rules[0].w + between + rules[1].w) / 2;
  const half = (c: Col) => v.pick(HEAD[c][2], HEAD[c][3]) / 2;
  const linked = s.link === null ? null : now.get(`teacher-${s.link}`);
  const target = s.link === null ? null : now.get(`who-${s.link}`);
  const refused = s.refused && now.get(`teacher-${s.refused.id}`);
  const verdict: { text: string; tone: Tone } | null =
    s.verdict &&
    {
      "3nf": { text: ko ? "제3정규형" : "third normal form", tone: "done" as const },
      bcnf: { text: "BCNF", tone: "done" as const },
      not: { text: ko ? "BCNF 가 아님" : "not in BCNF", tone: "danger" as const },
    }[s.verdict];
  return (
    <>
      {linked && target ? (
        <Wire
          key="link"
          from={{ x: linked.x + half("teacher") + 4, y: linked.y }}
          to={{ x: target.x - half("teacher") - 4, y: target.y }}
          tone="active"
          arrow
        />
      ) : null}
      {drawTables(tables)}
      {rules.map((r, i) => (
        <Block
          key={r.key}
          x={left + (i ? rules[0].w + between : 0) + r.w / 2}
          y={start + rule / 2}
          w={r.w}
          h={rule}
          depth={v.pick(8, 6)}
          mono={false}
          size={v.pick(20, 13)}
          tone={r.tone}
          lift={r.tone === "active"}
          label={r.text}
        />
      ))}
      {refused ? (
        <Cross
          key="refused"
          x={refused.x + half("teacher") + v.pick(36, 18)}
          y={refused.y}
          r={v.pick(16, 9)}
        />
      ) : null}
      {verdict ? (
        <Pill
          key="verdict"
          x={v.cx}
          y={top + body + pill / 2}
          text={verdict.text}
          tone={verdict.tone}
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

export function BoyceCoddNormalFormScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "제3정규형이 봐주는 되풀이" : "The repeat that third normal form lets pass"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
