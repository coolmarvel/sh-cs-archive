"use client";

// 조건 변수는 왜 if 가 아니라 while 인가 (레슨 mesa-semantics-and-while).
// 밖 / m 대기, 방(잠금 m 을 쥔 스레드와 한 칸짜리 버퍼), 조건 대기열 cv. 위 알약에 지금 쓰는 조건문을 적는다.
import { Places, scene, type Thing, type Tone } from "@/components/stage";
import { describe, scenarios, WHOS, type MesaState, type Spot, type Who } from "./frames";

function toneOf(s: MesaState, w: Who): Tone {
  if (w === "C1" && s.underflow) return "danger";
  const spot = s.spot[w];
  if (spot === "room") return "active";
  if (spot === "cv") return "danger";
  if (spot === "lockWait") return "focus";
  return s.done[w] ? "done" : "idle";
}

function verdict(s: MesaState, ko: boolean): { text: string; tone: Tone } {
  if (s.underflow)
    return {
      text: ko ? "언더플로: 빈 버퍼에서 꺼냄" : "Underflow: took from empty buffer",
      tone: "danger",
    };
  if (s.rechecked)
    return {
      text: ko
        ? "while 재확인 -> 빈 버퍼 보고 도로 잠듦"
        : "while re-checked -> empty, sleeps again",
      tone: "done",
    };
  if (s.spot.C1 === "lockWait" && s.owner === "C2")
    return {
      text: ko ? "C2 가 먼저 m 을 얻어 A 를 가져감" : "C2 gets m ahead of C1 and takes A",
      tone: "focus",
    };
  return s.item
    ? { text: ko ? "버퍼: [A] (count = 1)" : "Buffer: [A] (count = 1)", tone: "teal" }
    : { text: ko ? "버퍼: 비어 있음 (count = 0)" : "Buffer: empty (count = 0)", tone: "idle" };
}

export default scene(
  { ko: "Mesa 의미론: if 와 while 의 차이", en: "Mesa semantics: if versus while" },
  { scenarios, describe },
  (s, _view, ko) => {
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
        sub: notes[s.spot[w]],
        tone: toneOf(s, w),
        lift: s.active.includes(w),
      }));
    return (
      <Places
        note={verdict(s, ko)}
        chips={[
          s.mode === "use-if"
            ? { id: "cond", mono: true, tone: "danger", text: "if (count == 0)" }
            : { id: "cond", mono: true, tone: "done", text: "while (count == 0)" },
          s.owner
            ? {
                id: "owner",
                tone: "violet",
                text: ko ? `m 주인: ${s.owner}` : `m owner: ${s.owner}`,
              }
            : { id: "owner", text: ko ? "m 비어 있음" : "m is free" },
        ]}
        rows={[
          [
            {
              label: ko ? "밖 / m 대기" : "Outside / wait m",
              share: 1.35,
              tone: at("lockWait").length ? "focus" : undefined,
              things: at("out", "lockWait"),
            },
            {
              label: ko ? "방: 잠금 m" : "Room: mutex m",
              share: 1.2,
              tone: s.underflow ? "danger" : s.owner ? "active" : undefined,
              seats: 1,
              things: at("room"),
              fixed: {
                id: "buf",
                wide: 1.2,
                label: s.item ?? "-",
                sub: "buf",
                tone: s.underflow
                  ? "danger"
                  : s.itemTouch === "write"
                    ? "focus"
                    : s.item
                      ? "teal"
                      : "ghost",
                lift: s.itemTouch !== null,
                wrong: s.underflow,
              },
            },
            {
              label: ko ? "조건 대기열 cv" : "Condition queue cv",
              tone: s.spot.C1 === "cv" ? "danger" : undefined,
              things: at("cv"),
            },
          ],
        ]}
      />
    );
  },
);
