"use client";

// 조건 변수 둘: 맞는 쪽만 깨우기 (레슨 two-condition-variables).
// 윗줄은 준비와 방(잠금 m 과 한 칸짜리 버퍼), 아랫줄은 조건 대기열 하나 또는 not_full 과 not_empty 둘이다.
import { Places, scene, type Place, type Tone } from "@/components/stage";
import { describe, scenarios, WHOS, type TwoCvState, type Who } from "./frames";

function toneOf(s: TwoCvState, w: Who): Tone {
  if (s.place[w] === "room") return "active";
  if (s.place[w] !== "ready") return "danger";
  return w === "P" ? "violet" : "teal";
}

function verdict(s: TwoCvState, ko: boolean): { text: string; tone: Tone } {
  if (s.allAsleep)
    return {
      text: ko ? "모두 잠듦: 깨워 줄 스레드 없음" : "All asleep: nobody left to wake them",
      tone: "danger",
    };
  if (s.mode === "two-cv")
    return {
      text: ko
        ? "생산자 -> not_empty, 소비자 -> not_full"
        : "Producer -> not_empty, consumer -> not_full",
      tone: s.summary ? "done" : "idle",
    };
  if (s.mode === "broadcast")
    return {
      text: ko ? "broadcast: 모두 깨워 멈춤은 막음" : "broadcast: wakes all, avoids stall",
      tone: s.wastedWakeups ? "focus" : "idle",
    };
  return {
    text: ko
      ? "한 대기열 cv 에 생산자와 소비자가 섞임"
      : "Producers and consumers share one cv queue",
    tone: "idle",
  };
}

export default scene(
  { ko: "조건 변수 하나 대 둘, 그리고 모두 깨우기", en: "One CV versus two CVs and broadcast" },
  { scenarios, describe },
  (s, _view, ko) => {
    const thread = (w: Who) => ({
      id: w,
      label: w,
      tone: toneOf(s, w),
      lift: s.active.includes(w),
    });
    const queue = (label: string, line: readonly Who[]): Place => ({
      label,
      tone: line.length ? "danger" : undefined,
      things: line.map(thread),
    });
    return (
      <Places
        note={verdict(s, ko)}
        chips={[
          s.owner
            ? {
                id: "owner",
                tone: "active",
                text: ko ? `m 주인: ${s.owner}` : `m owner: ${s.owner}`,
              }
            : { id: "owner", text: ko ? "m 비어 있음" : "m is free" },
          {
            id: "wasted",
            tone: s.wastedWakeups > 0 ? "focus" : s.summary && !s.allAsleep ? "done" : "idle",
            text: ko ? `헛깨어남 ${s.wastedWakeups}` : `Wasted wakes: ${s.wastedWakeups}`,
          },
        ]}
        rows={[
          [
            {
              label: ko ? "준비" : "Ready",
              things: WHOS.filter((w) => s.place[w] === "ready").map(thread),
            },
            {
              label: ko ? "방: 잠금 m" : "Room: mutex m",
              tone: s.owner ? "active" : undefined,
              seats: 1,
              things: s.owner ? [thread(s.owner)] : [],
              fixed: {
                id: "buf",
                wide: 1.2,
                label: s.buf ?? "-",
                sub: "buf",
                tone: s.bufTouch === "put" ? "focus" : s.buf ? "teal" : "ghost",
                lift: s.bufTouch !== null,
              },
            },
          ],
          s.mode === "two-cv"
            ? [
                queue(ko ? "not_full (생산자)" : "not_full (prod)", s.notFullQueue),
                queue(ko ? "not_empty (소비자)" : "not_empty (cons)", s.notEmptyQueue),
              ]
            : [queue(ko ? "조건 대기열 cv (공용)" : "Shared condition queue cv", s.cvQueue)],
        ]}
      />
    );
  },
);
