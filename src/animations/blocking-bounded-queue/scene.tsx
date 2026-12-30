"use client";

// 막는 유한 큐: 용량, 배압, 종료 (레슨 blocking-bounded-queue).
// 생산자 / not_full, 유한 큐 두 칸, 소비자 / not_empty. 스레드의 작은 글자는 부른 함수나 그 결과다.
import { Places, scene, type Place, type Tone } from "@/components/stage";
import { countSlots, describe, scenarios, type QueueThread, type TState } from "./frames";

const TONES: Record<TState, Tone> = {
  idle: "idle",
  active: "active",
  sleep: "focus",
  reject: "danger",
  done: "done",
};

export default scene(
  {
    ko: "막는 유한 큐: 배압과 안전한 종료",
    en: "Blocking bounded queue: backpressure and shutdown",
  },
  { scenarios, describe },
  (s, _view, ko) => {
    const filled = countSlots(s);
    const side = (label: string, name: QueueThread["side"]): Place => {
      const threads = s.threads.filter((t) => t.side === name);
      return {
        label,
        share: 1.15,
        tone: threads.some((t) => t.state === "sleep") ? "focus" : undefined,
        things: threads.map(({ id, state, noteKo, noteEn }) => ({
          id,
          label: id,
          sub: ko ? noteKo : noteEn,
          tone: TONES[state],
          lift: s.active.includes(id),
        })),
      };
    };
    return (
      <Places
        roomy
        note={{ text: ko ? s.bannerKo : s.bannerEn, tone: s.bannerTone }}
        chips={[
          {
            id: "fill",
            text: ko ? `채움 ${filled} / 2` : `Filled ${filled} / 2`,
            tone: filled === 2 ? "focus" : filled === 0 ? "idle" : "teal",
          },
          s.closed
            ? {
                id: "closed",
                tone: "violet",
                text: ko ? "상태: 닫힘 (closed = 1)" : "State: closed (1)",
              }
            : { id: "closed", text: ko ? "상태: 열림" : "State: open" },
        ]}
        rows={[
          [
            side(ko ? "생산자 / not_full" : "Producers / not_full", "prod"),
            {
              label: ko ? "유한 큐 (2칸)" : "Bounded queue (2)",
              tone: s.closed
                ? "violet"
                : s.touchedSlot === null
                  ? undefined
                  : filled === 2
                    ? "focus"
                    : "idle",
              shelf: true,
              things: s.slots.map((value, i) => ({
                id: `slot-${i}`,
                wide: 0.9,
                label: value ?? "",
                tone: value === null ? "ghost" : s.touchedSlot === i ? "focus" : "teal",
                lift: s.touchedSlot === i,
              })),
            },
            side(ko ? "소비자 / not_empty" : "Consumers / not_empty", "cons"),
          ],
        ]}
      />
    );
  },
);
