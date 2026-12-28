"use client";

// 초록이 표, 청록이 함께 쥔 쪽, 주황이 혼자 쥐거나 고치기를 막는 쪽, 빨강이 기다리는 쪽과 물러난 쪽, 점선이 빈 자리다 (DB-006).
import { ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawLanes, type Lane, type Token } from "../row-locks/lanes";
import { describe, scenarios, type Job, type TableState, type Turn } from "./frames";

const WORDS: Readonly<Record<Job, { ko: string; en: string }>> = {
  read: { ko: "읽기", en: "read" },
  update: { ko: "고치기", en: "update" },
  index: { ko: "색인 만들기", en: "index" },
  column: { ko: "열 더하기", en: "column" },
};

function draw(s: TableState, v: StageView, ko: boolean) {
  const token = (t: Turn, waits: boolean): Token => ({
    id: t.who,
    label: t.who,
    sub: s.open === t.who ? (ko ? "읽고 쉼" : "resting") : ko ? WORDS[t.job].ko : WORDS[t.job].en,
    tone: waits ? "danger" : t.job === "column" || t.job === "index" ? "focus" : "teal",
    lift: s.now.includes(t.who),
  });
  const extra = s.column ? (ko ? "열 하나 늘어남" : "one more column") : null;
  const indexed = s.indexed ? (ko ? "색인 생김" : "now indexed") : null;
  const lane: Lane = {
    key: "table",
    item: {
      label: ko ? "계좌 표" : "accounts",
      sub: extra ?? indexed ?? (ko ? "줄 100만 개" : "1 million rows"),
      tone: "done",
      lift: Boolean(extra ?? indexed),
    },
    holders: s.held.map((t) => token(t, false)),
    waiters: s.line.map((t) => token(t, true)),
    note: s.gaveUp
      ? {
          text: ko ? `${s.gaveUp} 오류: 시간 초과` : `${s.gaveUp} fails: timeout`,
          tone: "danger",
          at: "held",
        }
      : undefined,
  };
  return drawLanes(
    v,
    [lane],
    {
      seats: 2,
      line: 3,
      names: { held: ko ? "쥔 쪽" : "holding", line: ko ? "기다리는 줄" : "waiting line" },
    },
    ko,
  );
}

export function TableLocksScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "표 잠금과 기다리는 줄" : "Table locks and the waiting line"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
