"use client";

// 조건 변수: 잠금을 놓고 잠들기 (레슨 condition-variable-basics).
// 밖 / m 대기, 방(잠금 m 을 쥔 스레드와 함께 쓰는 item), 조건 대기열 cv. 아래 알약은 이번 단계의 사건이다.
import { Places, scene, type Thing, type Tone } from "@/components/stage";
import { describe, scenarios, WHOS, type CvBasicsState, type Spot, type Who } from "./frames";

function toneOf(s: CvBasicsState, w: Who): Tone {
  const spot = s.spot[w];
  if (spot === "room") return "active";
  if (spot === "cv") return "danger";
  if (spot === "lockWait") return "focus";
  return s.done[w] ? "done" : "idle";
}

function verdict(s: CvBasicsState, ko: boolean): { text: string; tone: Tone } {
  if (s.signalLost)
    return {
      text: ko ? "signal(cv) 사라짐: cv 가 비어 있음" : "signal(cv) lost: cv queue is empty",
      tone: "danger",
    };
  if (s.stuck)
    return {
      text: ko ? "잃어버린 깨우기: C 는 영영 잠듦" : "Lost wakeup: C sleeps forever",
      tone: "danger",
    };
  if (s.spot.C === "lockWait")
    return {
      text: ko ? "C 깨어남 -> m 풀리길 기다림" : "C woken -> waiting to re-lock m",
      tone: "focus",
    };
  if (s.cSawEmpty)
    return {
      text: ko ? "잠금 없이 item 확인 (위험한 틈)" : "Checked item without lock (race gap)",
      tone: "focus",
    };
  if (s.summary)
    return {
      text: ko ? "원자적 해제 + 잠듦 + 다시 잠금" : "Atomic unlock, sleep, then re-lock",
      tone: "done",
    };
  return {
    text: ko ? `item = ${s.item ?? "비어 있음"}` : `item = ${s.item ?? "empty"}`,
    tone: s.item ? "teal" : "idle",
  };
}

export default scene(
  { ko: "조건 변수: 잠금을 놓고 잠들기", en: "Condition variables: releasing the lock to sleep" },
  { scenarios, describe },
  (s, _view, ko) => {
    const asleep = s.spot.C === "cv";
    const notes: Record<Spot, string | undefined> = {
      out: undefined,
      room: undefined,
      lockWait: ko ? "m 대기" : "wait m",
      cv: ko ? "잠듦" : "asleep",
    };
    const at = (...spots: Spot[]) =>
      WHOS.filter((w) => spots.includes(s.spot[w])).map((w): Thing => ({
        id: w,
        label: w,
        sub:
          notes[s.spot[w]] ?? (w === "C" && s.cSawEmpty ? (ko ? "빈 것 봄" : "empty?") : undefined),
        tone: toneOf(s, w),
        lift: s.active.includes(w),
      }));
    return (
      <Places
        note={verdict(s, ko)}
        chips={[
          s.owner
            ? {
                id: "owner",
                tone: "violet",
                text: ko ? `m 주인: ${s.owner}` : `m owner: ${s.owner}`,
              }
            : { id: "owner", text: ko ? "m 비어 있음" : "m is free" },
          asleep
            ? { id: "cv", tone: "danger", text: ko ? "cv 대기: C" : "cv queue: C" }
            : { id: "cv", text: ko ? "cv 대기: 비어 있음" : "cv queue: empty" },
        ]}
        rows={[
          [
            {
              label: ko ? "밖 / m 대기" : "Outside / wait m",
              tone: s.spot.C === "lockWait" ? "focus" : undefined,
              things: at("out", "lockWait"),
            },
            {
              label: ko ? "방: 잠금 m" : "Room: mutex m",
              share: 1.15,
              tone: s.owner ? "active" : undefined,
              seats: 1,
              things: at("room"),
              fixed: {
                id: "item",
                wide: 1.2,
                label: s.item ?? "-",
                sub: "item",
                tone: s.itemTouch === "write" ? "focus" : s.item ? "teal" : "ghost",
                lift: s.itemTouch !== null,
              },
            },
            {
              label: ko ? "조건 대기열 cv" : "Condition queue cv",
              tone: asleep || s.signalLost ? "danger" : undefined,
              things: at("cv"),
              wrong: s.signalLost,
            },
          ],
        ]}
      />
    );
  },
);
