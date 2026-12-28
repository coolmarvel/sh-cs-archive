"use client";

// 초록이 잠금이 걸리는 줄, 청록이 함께 붙든 쪽, 주황이 혼자 붙든 쪽, 빨강이 기다리는 쪽과 오류, 점선이 빈 자리다 (DB-006).
import { ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawLanes, type Lane, type Token } from "../row-locks/lanes";
import type { RowMode } from "../row-locks/lock-table";
import { describe, scenarios, type ShareState, type Who } from "./frames";

const SHARED: readonly RowMode[] = ["FOR SHARE", "FOR KEY SHARE"];
const NAMES = {
  price: { ko: "가격", en: "price" },
  stock: { ko: "재고", en: "stock" },
  points: { ko: "점수", en: "points" },
} as const;

/** 토큰의 둘째 줄: 무엇을 하려고 붙드나 */
function work(s: ShareState, mode: RowMode, ko: boolean): string {
  if (mode === "FOR SHARE") return "FOR SHARE";
  if (mode === "FOR KEY SHARE") return ko ? "주문 넣기" : "adds order";
  if (mode === "FOR UPDATE") return ko ? "지우기" : "delete";
  return ko ? `${NAMES[s.column].ko} 고치기` : `new ${NAMES[s.column].en}`;
}

function note(s: ShareState, ko: boolean): Lane["note"] {
  if (s.failed) {
    const why =
      s.failed.why === "deadlock"
        ? ko
          ? "교착 상태"
          : "deadlock"
        : ko
          ? "주문이 있음"
          : "it has orders";
    return {
      text: ko ? `${s.failed.who} 오류: ${why}` : `${s.failed.who} fails: ${why}`,
      tone: "danger",
      at: "held",
    };
  }
  if (s.passed)
    return {
      text: ko ? `${s.passed} 는 바로 끝남` : `${s.passed} is done at once`,
      tone: "active",
      at: "held",
    };
}

function draw(s: ShareState, v: StageView, ko: boolean) {
  const token = (h: { who: Who; mode: RowMode }, waits: boolean): Token => ({
    // 함께 쥔 채로 고치기를 기다리는 쪽은 두 자리에 보인다
    id: waits && s.held.some((x) => x.who === h.who) ? `${h.who}-wants` : h.who,
    label: h.who,
    sub: work(s, h.mode, ko),
    tone: waits ? "danger" : SHARED.includes(h.mode) ? "teal" : "focus",
    lift: s.now.includes(h.who),
  });
  const { ko: koName, en } = NAMES[s.column];
  const customer = s.column === "points";
  const lane: Lane = {
    key: "row",
    item: {
      label: ko ? (customer ? "손님 7번" : "상품 5번") : customer ? "customer 7" : "product 5",
      sub: ko ? `${koName} ${s.value}` : `${en} ${s.value}`,
      tone: "done",
    },
    holders: s.held.map((h) => token(h, false)),
    waiters: s.line.map((h) => token(h, true)),
    note: note(s, ko),
  };
  return drawLanes(v, [lane], { seats: 2, line: 2 }, ko);
}

export function SharedAndExclusiveLocksScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "함께 붙들기와 혼자 붙들기" : "Holding together and holding alone"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
