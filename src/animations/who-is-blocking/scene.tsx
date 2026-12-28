"use client";

// 초록이 줄, 주황이 붙든 쪽, 빨강이 기다리는 쪽, 점선이 빈 자리다. 떠오른 상자가 지금 들여다보는 쪽이다 (DB-006).
import { ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawLanes, type Lane } from "../row-locks/lanes";
import { KEYS, describe, scenarios, type JamState, type Key, type Who } from "./frames";

function note(s: JamState, key: Key, ko: boolean): Lane["note"] {
  if (s.cut?.how === "cancel" && key === "A")
    return { text: ko ? "취소할 문장이 없음" : "nothing to cancel", tone: "danger", at: "held" };
  if (s.cut?.how === "terminate" && key === (s.cut.who === "T1" ? "A" : "B"))
    return {
      text: ko ? `${s.cut.who} 의 접속을 끊음` : `${s.cut.who} disconnected`,
      tone: "danger",
      at: "held",
    };
  if (s.root && s.held[key] === s.root)
    return {
      text: ko ? "뿌리: 기다리는 것이 없음" : "root: waits for nobody",
      tone: "active",
      at: "held",
    };
}

function draw(s: JamState, v: StageView, ko: boolean) {
  /** 이 쪽이 기다리고 있는 줄 */
  const waitsFor = (who: Who) => KEYS.find((k) => s.line[k].includes(who));
  const lanes = KEYS.map((key): Lane => {
    const who = s.held[key];
    const other = who ? waitsFor(who) : undefined;
    const looked = (w: Who) => s.look.some((l) => l.who === w && l.key === key);
    return {
      key,
      item: { label: ko ? `계좌 ${key}` : `account ${key}`, tone: "done" },
      holders: who
        ? [
            {
              // 붙든 채로 다른 줄을 기다리는 쪽은 두 칸에 보인다
              id: `${who}-${key}`,
              label: who,
              sub:
                who === s.resting
                  ? ko
                    ? "고쳐 놓고 쉬는 중"
                    : "changed it, now idle"
                  : other
                    ? ko
                      ? `${other} 를 기다리는 중`
                      : `waiting for ${other}`
                    : ko
                      ? "고치는 중"
                      : "updating",
              tone: "focus",
              lift: looked(who),
            },
          ]
        : [],
      waiters: s.line[key].map((w) => ({
        id: `${w}-${key}`,
        label: w,
        sub: ko ? "기다림" : "waits",
        tone: "danger",
        lift: looked(w),
      })),
      note: note(s, key, ko),
    };
  });
  return drawLanes(v, lanes, { seats: 1, line: 2, lineNameLeft: true }, ko);
}

export function WhoIsBlockingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "막힌 쪽에서 뿌리까지 따라가기" : "From the stuck session to the root"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
