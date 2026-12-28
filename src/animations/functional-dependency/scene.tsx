"use client";

// 함수적 종속을 줄마다 견주어 보기 (DB-009). 파랑이 지금 읽는 줄과 견주는 메모, 주황이 방금 적은 메모, 청록이 전에 적은 메모,
// 초록이 어긋나지 않은 줄과 규칙(지금 있는 줄에서), 빨강이 서로 다른 두 값과 깨진 규칙, 회색이 아직 읽지 않은 줄이다.
import { Block, Cross, ScenePlayer, Wire } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  drawTables,
  tableHeight,
  tableWidth,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { say } from "@/animations/update-anomalies/ledger";
import { describe, scenarios, type Col, type FdState } from "./frames";

const NAMES: Record<Col, { ko: string; en: string; wide: number; narrow: number }> = {
  no: { ko: "주문", en: "order", wide: 84, narrow: 52 },
  item: { ko: "상품", en: "item", wide: 112, narrow: 66 },
  who: { ko: "손님", en: "customer", wide: 128, narrow: 82 },
  city: { ko: "도시", en: "city", wide: 128, narrow: 82 },
  paid: { ko: "받은 값", en: "paid", wide: 112, narrow: 66 },
};

function draw(s: FdState, v: StageView, ko: boolean) {
  const size = v.pick(23, 15);
  const col = (id: Col, prefix = "") => ({
    id: prefix + id,
    label: say(NAMES[id], ko),
    w: v.pick(NAMES[id].wide, NAMES[id].narrow),
  });
  const left = s.cols.map((id) => col(id));
  // 왼쪽 열이 주문 번호로 바뀌어도 메모 표의 폭은 그대로 둔다
  const first = Math.max(col(s.x).w, col("item").w);
  const right = [{ ...col(s.x, "memo-"), w: first }, col(s.y, "memo-")];
  const [wl, wr] = [tableWidth(left, size), tableWidth(right, size)];
  const gap = v.pick(110, 26);
  const slots = s.x === "city" ? 5 : 4;
  const h = tableHeight(slots, size);
  const rule = v.pick(52, 38);
  const space = v.pick(34, 26);
  const top = v.cy - (rule + space + h) / 2;
  const x0 = v.cx - (wl + gap + wr) / 2;
  const clash = s.result === "clash";
  const notes = s.memo.map((n) => n.x.en);

  const rows: CellTable = {
    key: "rows",
    title: ko ? "읽을 줄" : "rows to read",
    x: x0 + wl / 2,
    top: top + rule + space,
    size,
    cols: left,
    rows: s.lines.map((line, i) =>
      s.cols.map((id) => {
        const now = i === s.now;
        const part = id === s.x || id === s.y;
        const tone: Tone = !part
          ? "idle"
          : now
            ? clash && id === s.y
              ? "danger"
              : "active"
            : i < s.read
              ? "done"
              : "idle";
        return { key: `${id}-${i}`, text: say(line[id], ko), tone, lift: now && part };
      }),
    ),
  };
  const memo: CellTable = {
    key: "memo",
    title: ko ? "메모" : "notes",
    x: x0 + wl + gap + wr / 2,
    top: rows.top,
    size,
    cols: right,
    rows: s.memo.map((n, i) => {
      const hit = s.now !== null && notes.indexOf(s.lines[s.now][s.x].en) === i;
      const fresh = s.fresh.includes(i);
      const tone = (id: "x" | "y"): Tone =>
        fresh ? "focus" : hit ? (clash && id === "y" ? "danger" : "active") : "teal";
      return (["x", "y"] as const).map((id) => ({
        key: `memo-${s.x}-${id}-${i}`,
        text: say(n[id], ko),
        tone: tone(id),
        lift: fresh || hit,
      }));
    }),
  };

  const y = top + rule / 2;
  const bw = v.pick(150, 104);
  const far = v.pick(150, 104);
  const tone: Tone = s.verdict === "holds" ? "done" : s.verdict === "broken" ? "danger" : "dark";
  return (
    <>
      {drawTables([rows, memo])}
      {(["x", "y"] as const).map((side) => (
        <Block
          key={`rule-${side}`}
          x={v.cx + (side === "x" ? -far : far)}
          y={y}
          w={bw}
          h={rule}
          mono={false}
          size={v.pick(24, 16)}
          tone={tone}
          label={say(NAMES[s[side]], ko)}
        />
      ))}
      <Wire
        key="rule"
        from={{ x: v.cx - far + bw / 2 + v.pick(16, 11), y }}
        to={{ x: v.cx + far - bw / 2 - v.pick(6, 5), y }}
        tone={s.verdict === "holds" ? "done" : s.verdict === "broken" ? "danger" : "idle"}
        active={s.verdict === "holds"}
        broken={s.verdict !== "holds"}
        arrow
      />
      {s.verdict === "broken" ? (
        <Cross key="broken" x={v.cx + v.pick(4, 2)} y={y} r={v.pick(18, 13)} />
      ) : null}
    </>
  );
}

export function FunctionalDependencyScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "하나를 알면 다른 하나가 정해지나" : "Does one determine the other?"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
